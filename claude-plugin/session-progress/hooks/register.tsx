import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, Timer, ToolCallInput } from 'claude-code'

import type {
  BackgroundTask,
  ContextSegment,
  FinishedCall,
  PlanLimit,
  RemoteControl,
  RemoteControlState,
  RunningCall,
  SkillRef,
  Step,
  StepStatus,
} from '../types'

const PANE = 'progress'
const TITLE = '🏃 Progress'
const PLAN_TOOL = /(^|__)update_plan$/
const WRAP_UP_TOOL = /(^|__)wrap_up$/
const STOP_TOOL = /^(TaskStop|KillShell|KillBash)$/
const RECENT_KEPT = 50
const CONTEXT_CELLS = 30
const LEGEND_NAME_MAX = 22
const USAGE_CELLS = 20
const TICK_MS = 500
const SLOW_MS = 60_000
const VERY_SLOW_MS = 300_000
const SESSIONS_SERVER = 'ccd_session_mgmt'
const REMOTE_CONTROL_TOOL = /(^|__)set_remote_control$/
const CONNECTING_POLL_MS = 2_000
const CONNECTING_POLLS = 15
const SPINNER = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏']

const plan = atom({ plugin: 'session-progress', key: 'plan' } as const, [], {
  shape: 'plan-1',
})
const running = atom(
  { plugin: 'session-progress', key: 'running' } as const,
  [],
  { shape: 'running-2' },
)
const recent = atom({ plugin: 'session-progress', key: 'recent' } as const, [], {
  shape: 'recent-2',
})
const expanded = atom(
  { plugin: 'session-progress', key: 'expanded' } as const,
  [],
  { shape: 'expanded-1' },
)
const turnCount = atom(
  { plugin: 'session-progress', key: 'turnCount' } as const,
  { calls: 0, failures: 0 },
  { shape: 'turn-1' },
)
const contextFill = atom(
  { plugin: 'session-progress', key: 'context' } as const,
  { window: 0 },
  { shape: 'context-3' },
)
const background = atom(
  { plugin: 'session-progress', key: 'background' } as const,
  [],
  { shape: 'background-2' },
)
const activeSkill = atom(
  { plugin: 'session-progress', key: 'skill' } as const,
  null as SkillRef | null,
  { shape: 'skill-1' },
)
const flippedGroups = atom(
  { plugin: 'session-progress', key: 'flippedGroups' } as const,
  [],
  { shape: 'groups-1' },
)
const planUsage = atom(
  { plugin: 'session-progress', key: 'planUsage' } as const,
  [],
  { shape: 'usage-1' },
)
const remoteControl = atom(
  { plugin: 'session-progress', key: 'remoteControl' } as const,
  { state: 'unknown', isChanging: false } as RemoteControl,
  { shape: 'remote-1' },
)
const now = atom({ plugin: 'session-progress', key: 'now' } as const, 0)

let ticker: Timer | undefined
let connectingPoll: Timer | undefined

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'progress',
      description: 'Open the session progress pane',
    })
    const started = await next(e)
    await $.ui.open({ id: PANE, title: TITLE })
    await refreshContext($, true)
    await refreshRemoteControl($)

    return started
  })

  on('command.run', { command: 'progress' }, async $ => {
    const { isPlaced } = await $.ui.open({ id: PANE, title: TITLE })

    return {
      text: isPlaced
        ? 'Progress pane opened.'
        : 'This surface does not show panes.',
    }
  })

  on('tool.call', async ($, e, next) => {
    if (PLAN_TOOL.test(e.tool) || WRAP_UP_TOOL.test(e.tool)) {
      const ran = await next(e)
      if (ran.deny !== undefined || ran.isError === true) return ran
      await update($, plan, steps =>
        PLAN_TOOL.test(e.tool)
          ? applyPlanUpdate(steps, args(e))
          : steps.map(s => ({ ...s, status: 'completed' })),
      )

      return ran
    }

    const startedAt = await $.clock.now()
    const tool = shortToolName(e.tool)
    const isAgent = e.agentId !== undefined
    const isSkill = tool === 'Skill'
    const parent = !isAgent && !isSkill ? await read($, activeSkill) : null
    const call: RunningCall = {
      id: e.tool_use_id,
      tool,
      label: labelOf(e),
      details: detailsOf(e),
      startedAt,
      isAgent,
      ...(parent ? { parentId: parent.id, skill: parent.name } : {}),
    }
    await update($, now, () => startedAt)
    await update($, running, list => [...list, call])
    showStatus($, [call])
    startTicker($)

    let hasFailed = true
    let backgroundId: string | undefined
    try {
      const ran = await next(e)
      hasFailed = ran.deny !== undefined || ran.isError === true
      backgroundId = hasFailed ? undefined : backgroundIdOf(e, ran.result)

      return ran
    } finally {
      const { startedAt: _, ...rest } = call
      const done: FinishedCall = {
        ...rest,
        ms: (await $.clock.now()) - startedAt,
        hasFailed,
        isBackground: backgroundId !== undefined,
      }
      const left = await update($, running, list =>
        list.filter(one => one.id !== call.id),
      )
      await update($, recent, list => [done, ...list].slice(0, RECENT_KEPT))
      if (backgroundId !== undefined) {
        const task: BackgroundTask = {
          id: backgroundId,
          toolUseId: call.id,
          kind: call.tool,
          label: call.label,
          startedAt,
        }
        await update($, background, list =>
          list.some(one => one.id === task.id) ? list : [...list, task],
        )
      }
      if (isSkill && !hasFailed && !isAgent) {
        await update($, activeSkill, () => ({ id: call.id, name: call.label }))
      }
      if (STOP_TOOL.test(e.tool) && !hasFailed) {
        await finishBackground($, stringArgs(e), 'killed')
      }
      await update($, turnCount, t => ({
        calls: t.calls + 1,
        failures: t.failures + (hasFailed ? 1 : 0),
      }))
      showStatus($, left)
      alertWhenDone($, done)
      if (left.length === 0 && (await read($, background)).length === 0) stopTicker()
      if (!call.isAgent) await refreshContext($)
      if (REMOTE_CONTROL_TOOL.test(e.tool)) await refreshRemoteControl($)
    }
  }).catch(($, e, next) => next(e))

  on('prompt.submit', async ($, e, next) => {
    if (e.origin.kind === 'task-notification') {
      await finishBackground($, notifiedIds(e.text), tagOf(e.text, 'status'))
    }
    if (e.origin.kind === 'composer') await update($, activeSkill, () => null)

    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      await update($, turnCount, () => ({ calls: 0, failures: 0 }))
    }

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const ran = await next(e)
    if (e.agentId !== undefined) return ran
    await update($, activeSkill, () => null)
    await refreshContext($, true)
    await refreshRemoteControl($)
    const count = await read($, turnCount)
    if (count.calls === 0) return ran

    return { ...ran, text: turnSummary(e.durationMs, count.calls, count.failures) }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const [steps, calls, tasks] = await Promise.all([
      read($, plan),
      read($, running),
      read($, background),
    ])
    const isPlanOpen = steps.some(s => s.status !== 'completed')
    const isBusy = calls.length > 0 || tasks.length > 0 || (e.props.isWorking && isPlanOpen)
    if (e.props.hasSurvey || !isBusy) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const at = await read($, now)
    const elapsed = (ms: number) => {
      const color = timerColor(ms)

      return (
        <Text tabular color={color} dimColor={color === undefined}>
          {duration(Math.max(0, ms))}
        </Text>
      )
    }
    const toolTag = (tool: string) => {
      const { color, icon } = toolStyle(tool)

      return <Text color={color} weight="semibold">{`${icon} ${tool}`}</Text>
    }
    const call = calls.at(-1)
    const task = tasks[0]
    const doneCount = steps.filter(s => s.status === 'completed').length
    const width = Math.max(30, e.props.bodyColumns ?? 80)

    return (
      <Box>
        <Text>
          {steps.length > 0 ? (
            <Text>
              <Text color="success">{bar(doneCount, steps.length, 10)}</Text>
              <Text tabular>{` ${doneCount}/${steps.length}  `}</Text>
            </Text>
          ) : (
            ''
          )}
          {call ? (
            <Text>
              {call.skill ? <Text color="claude">{`★ ${clip(call.skill, 24)} › `}</Text> : ''}
              <Text color="warning">{`${spinnerAt(at)} `}</Text>
              {toolTag(call.tool)}{' '}
              {elapsed(at - call.startedAt)}
              {call.label ? ` · ${clip(call.label, width - call.tool.length - 30)}` : ''}
            </Text>
          ) : task ? (
            <Text>
              <Text color="suggestion">{`${spinnerAt(at)} `}</Text>
              <Text dimColor>{`${tasks.length} in background · `}</Text>
              <Text weight="semibold">{task.kind}</Text>{' '}
              {elapsed(at - task.startedAt)}
              {task.label ? ` · ${clip(task.label, width - task.kind.length - 45)}` : ''}
            </Text>
          ) : (
            <Text dimColor>thinking</Text>
          )}
        </Text>
      </Box>
    )
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    const [steps, calls, tasks, finished, openIds, flippedIds, current, at, fill, remote, limits, clockNow] =
      await Promise.all([
        read($, plan),
        read($, running),
        read($, background),
        read($, recent),
        read($, expanded),
        read($, flippedGroups),
        read($, activeSkill),
        read($, now),
        read($, contextFill),
        read($, remoteControl),
        read($, planUsage),
        $.clock.now(),
      ])
    const open = new Set(openIds)
    const flipped = new Set(flippedIds)
    const isGroupOpen = (id: string) => (id === current?.id) !== flipped.has(id)
    const toggle = (id: string) => () => update($, expanded, ids => toggled(ids, id, 20))
    const toggleGroup = (id: string) => () =>
      update($, flippedGroups, ids => toggled(ids, id, 50))
    const elapsed = (ms: number) => {
      const color = timerColor(ms)

      return (
        <Text tabular color={color} dimColor={color === undefined}>
          {duration(Math.max(0, ms))}
        </Text>
      )
    }
    const detailBox = (id: string, details: string[]) =>
      open.has(id) ? (
        <Box key={`${id}-details`} flexDirection="column" paddingLeft={4}>
          {details.length === 0 ? (
            <Text dimColor>No details.</Text>
          ) : (
            details.map(line => <Text dimColor>{line}</Text>)
          )}
        </Box>
      ) : null
    const width = Math.max(20, e.props.bodyColumns ?? 40)
    const doneCount = steps.filter(s => s.status === 'completed').length
    const room = Math.max(
      3,
      (e.viewport?.rows ?? 30) - steps.length - calls.length - tasks.length * 2 - 12,
    )

    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="column">
          {remote.state === 'unavailable' || remote.state === 'unknown' || remote.isChanging ? (
            <Text>
              <Text dimColor>{remote.isChanging ? '[…]' : '[ ]'}</Text>
              <Text weight="semibold">{' Remote Control'}</Text>
            </Text>
          ) : (
            <Button
              key="remote-control"
              plain
              label={remote.state === 'off' ? 'Turn Remote Control on' : 'Turn Remote Control off'}
              onPress={() => setRemoteControl($, remote.state === 'off')}
            >
              {remote.state === 'off' ? <Text dimColor>[ ]</Text> : <Text color="success">[✓]</Text>}
              <Text weight="semibold">{' Remote Control'}</Text>
            </Button>
          )}
          {REMOTE_NOTE[remote.state] === undefined ? null : (
            <Text dimColor>{REMOTE_NOTE[remote.state]}</Text>
          )}
          {remote.error ? <Text color="error">{clip(remote.error, width)}</Text> : null}
        </Box>

        <Box flexDirection="row" flexWrap="wrap" columnGap={4} rowGap={1}>
          <Box flexDirection="column">
            <Text weight="semibold">Context</Text>
            {fill.percent === undefined || fill.tokens === undefined ? (
              <Text dimColor>Measured after the next reply.</Text>
            ) : (
              <Box key="context" flexDirection="column">
                <Box flexDirection="row" columnGap={3}>
                  <Text tabular>{`${fill.percent}% used`}</Text>
                  <Text tabular dimColor>{`${tokens(fill.tokens)} / ${tokens(fill.window)}`}</Text>
                </Box>
                {fill.segments === undefined ? (
                  <Text wrap="clip">
                    <Text color={fillColor(fill.percent)}>{bar(fill.percent, 100, CONTEXT_CELLS)}</Text>
                  </Text>
                ) : (
                  <Text wrap="clip">
                    {segmentCells(fill.segments, fill.percent, fill.window, CONTEXT_CELLS).map(cell => (
                      <Text color={cell.color} dimColor={cell.color === undefined}>
                        {cell.glyph.repeat(cell.cells)}
                      </Text>
                    ))}
                  </Text>
                )}
                {fill.segments === undefined ? null : (
                  <Box flexDirection="column" display="none" hover={{ display: 'flex' }}>
                    {fill.segments.map(segment => (
                      <Box flexDirection="row">
                        <Box width={legendNameWidth(fill.segments ?? []) + 4}>
                          <Text>
                            <Text color={segment.kind === 'free' ? undefined : segment.color} dimColor={segment.kind === 'free'}>■</Text>
                            {` ${clip(segment.name, LEGEND_NAME_MAX)}`}
                          </Text>
                        </Box>
                        <Box width={8} justifyContent="flex-end">
                          <Text tabular dimColor>{tokens(segment.tokens)}</Text>
                        </Box>
                        <Box width={7} justifyContent="flex-end">
                          <Text tabular dimColor>{share(segment.tokens, fill.window)}</Text>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>
            )}
          </Box>

          <Box flexDirection="column">
            <Text weight="semibold">Usage</Text>
            {limits.length === 0 ? (
              <Text dimColor>Shown after the next reply.</Text>
            ) : (
              limits.map(limit => (
                <Box key={`usage-${limit.kind}`} flexDirection="row">
                  <Box width={labelWidth(limits) + 1}>
                    <Text>{limitName(limit.kind)}</Text>
                  </Box>
                  <Text wrap="clip">
                    <Text color={fillColor(limit.percentUsed)}>{fineBar(limit.percentUsed, USAGE_CELLS).filled}</Text>
                    <Text dimColor>{fineBar(limit.percentUsed, USAGE_CELLS).empty}</Text>
                    <Text tabular>{` ${Math.round(limit.percentUsed)}%`}</Text>
                    {limit.resetsAt === undefined ? '' : (
                      <Text dimColor>{` · resets in ${untilReset(limit.resetsAt, clockNow)}`}</Text>
                    )}
                  </Text>
                </Box>
              ))
            )}
          </Box>
        </Box>

        <Box flexDirection="column">
          <Text weight="semibold">Plan</Text>
          {steps.length === 0 ? (
            <Text dimColor>No task list in this session yet.</Text>
          ) : (
            <Box flexDirection="column">
              <Text>
                <Text color="success">{bar(doneCount, steps.length, 20)}</Text>{' '}
                <Text tabular>{`${doneCount} of ${steps.length} done`}</Text>
              </Text>
              {steps.map(step => (
                <Text
                  dimColor={step.status === 'completed'}
                  weight={step.status === 'in_progress' ? 'semibold' : undefined}
                >
                  {STEP_MARK[step.status]} {clip(step.content, width - 3)}
                </Text>
              ))}
            </Box>
          )}
        </Box>

        <Box flexDirection="column">
          <Text weight="semibold">Running now</Text>
          {calls.length === 0 ? (
            <Text dimColor>Nothing running.</Text>
          ) : (
            calls.map(call => (
              <Box key={`${call.id}-row`} flexDirection="column">
                <Button key={call.id} plain onPress={toggle(call.id)}>
                  {open.has(call.id) ? '▾ ' : '▸ '}
                  <Text color="warning">{`${spinnerAt(at)} `}</Text>
                  <Text color={toolStyle(call.tool).color} weight="semibold">
                    {`${toolStyle(call.tool).icon} ${call.tool}`}
                  </Text>
                  {call.isAgent ? ' (agent) ' : ' '}
                  {elapsed(at - call.startedAt)}
                </Button>
                {open.has(call.id)
                  ? detailBox(call.id, call.details)
                  : call.label
                    ? <Text dimColor>    {clip(call.label, width - 4)}</Text>
                    : null}
                {call.skill ? <Text color="claude">{`    in ★ ${clip(call.skill, width - 9)}`}</Text> : null}
              </Box>
            ))
          )}
        </Box>

        {tasks.length > 0 ? (
          <Box flexDirection="column">
            <Text weight="semibold">In background</Text>
            {tasks.map(task => (
              <Box key={`${task.id}-bg`} flexDirection="column">
                <Text>
                  <Text color="suggestion">{`${spinnerAt(at)} `}</Text>
                  <Text weight="semibold">{task.kind}</Text>{' '}
                  {elapsed(at - task.startedAt)}
                </Text>
                {task.label ? <Text dimColor>  {clip(task.label, width - 2)}</Text> : null}
              </Box>
            ))}
          </Box>
        ) : null}

        <Box flexDirection="column">
          <Text weight="semibold">Recent</Text>
          {finished.length === 0 ? (
            <Text dimColor>No tool calls yet.</Text>
          ) : (
            recentTree(finished, isGroupOpen).slice(0, room).map(({ call, branch, kids }) => (
              <Box key={`${call.id}-row`} flexDirection="column">
                <Button key={call.id} plain onPress={kids > 0 ? toggleGroup(call.id) : toggle(call.id)}>
                  {branch ? <Text dimColor>{`  ${branch}`}</Text> : ''}
                  {(kids > 0 ? isGroupOpen(call.id) : open.has(call.id)) ? '▾ ' : '▸ '}
                  <Text color={call.hasFailed ? 'error' : call.isBackground ? 'suggestion' : 'success'}>
                    {call.hasFailed ? '✗' : call.isBackground ? '◌' : '✓'}
                  </Text>
                  <Text color={toolStyle(call.tool).color}>
                    {` ${toolStyle(call.tool).icon} ${call.tool}`}
                  </Text>
                  <Text dimColor={!call.hasFailed}>
                    {`${call.isAgent ? ' (agent)' : ''}${call.isBackground ? ' (background)' : ''} `}
                  </Text>
                  {elapsed(call.ms)}
                  <Text dimColor={!call.hasFailed}>
                    {call.label ? ` · ${clip(call.label, width - call.tool.length - branch.length - (kids > 0 ? 30 : 20))}` : ''}
                  </Text>
                  {kids > 0 ? <Text dimColor>{` · ${kids} call${kids === 1 ? '' : 's'}`}</Text> : ''}
                </Button>
                {kids > 0 ? null : detailBox(call.id, call.details)}
              </Box>
            ))
          )}
        </Box>
      </Box>
    )
  })
}

type ToolStyle = { icon: string; color: string }

const SESSION_TOOLS = /^(SendMessage|send_message|start_session|hand_off_to_session|dismiss_task)$/

export function toolStyle(tool: string): ToolStyle {
  if (tool === 'Bash' || tool === 'PowerShell') return { icon: '$', color: 'bashBorder' }
  if (tool === 'Read') return { icon: '≡', color: 'suggestion' }
  if (tool === 'Edit' || tool === 'Write' || tool === 'NotebookEdit') return { icon: '✎', color: 'autoAccept' }
  if (tool === 'Grep' || tool === 'Glob') return { icon: '⌕', color: 'permission' }
  if (tool === 'Skill') return { icon: '★', color: 'claude' }
  if (tool === 'Agent') return { icon: '◆', color: 'merged' }
  if (tool === 'WebFetch' || tool === 'WebSearch') return { icon: '⊕', color: 'ide' }
  if (SESSION_TOOLS.test(tool)) return { icon: '⇄', color: 'planMode' }

  return { icon: '•', color: 'remember' }
}

function toggled(ids: string[], id: string, cap: number): string[] {
  return ids.includes(id) ? ids.filter(one => one !== id) : [...ids, id].slice(-cap)
}

type TreeRow ={ call: FinishedCall; branch: string; kids: number }

export function recentTree(calls: FinishedCall[], isOpen: (id: string) => boolean = () => true): TreeRow[] {
  const ids = new Set(calls.map(c => c.id))
  const kidsOf = new Map<string, FinishedCall[]>()
  for (const c of calls) {
    if (c.parentId === undefined || !ids.has(c.parentId)) continue
    kidsOf.set(c.parentId, [c, ...(kidsOf.get(c.parentId) ?? [])])
  }
  const rows: TreeRow[] = []
  for (const call of calls) {
    if (call.parentId !== undefined && ids.has(call.parentId)) continue
    const kids = kidsOf.get(call.id) ?? []
    rows.push({ call, branch: '', kids: kids.length })
    if (!isOpen(call.id)) continue
    kids.forEach((kid, i) => rows.push({ call: kid, branch: i === kids.length - 1 ? '└ ' : '├ ', kids: 0 }))
  }

  return rows
}

const STEP_MARK: Record<StepStatus, string> = {
  completed: '✓',
  in_progress: '●',
  pending: '○',
}

function backgroundIdOf(e: ToolCallInput, result: unknown): string | undefined {
  const fields = (result ?? {}) as Record<string, unknown>
  const idOf = (key: string) =>
    typeof fields[key] === 'string' && fields[key] !== '' ? (fields[key] as string) : undefined
  if (idOf('backgroundTaskId')) return idOf('backgroundTaskId')
  if (args(e).run_in_background !== true) return undefined

  return idOf('taskId') ?? idOf('task_id') ?? idOf('agentId') ?? idOf('agent_id') ?? e.tool_use_id
}

async function finishBackground(
  $: EngineInterface,
  ids: Set<string>,
  status: string | undefined,
): Promise<void> {
  const isNamed = (task: BackgroundTask) => ids.has(task.id) || ids.has(task.toolUseId)
  const finished = (await read($, background)).filter(isNamed)
  if (finished.length === 0) return
  const left = await update($, background, list => list.filter(task => !isNamed(task)))
  if (status !== 'killed') {
    const [mark, outcome] = status === 'failed' ? ['✗', 'failed'] : ['✓', 'finished']
    for (const task of finished) {
      $.ui.toast(`${mark} ${task.kind}${task.label ? ` · ${clip(task.label, 50)}` : ''} ${outcome} in the background`)
    }
  }
  if (left.length === 0 && (await read($, running)).length === 0) stopTicker()
}

function tagOf(text: string, tag: string): string | undefined {
  return new RegExp(`<${tag}>\\s*([^<]*?)\\s*</${tag}>`).exec(text)?.[1]
}

function notifiedIds(text: string): Set<string> {
  return new Set(
    [tagOf(text, 'task-id'), tagOf(text, 'tool-use-id')].filter(
      (id): id is string => id !== undefined && id !== '',
    ),
  )
}

function stringArgs(e: ToolCallInput): Set<string> {
  return new Set(
    Object.entries(args(e))
      .filter(([key, value]) => !NOT_ARGUMENTS.has(key) && typeof value === 'string')
      .map(([, value]) => value as string),
  )
}

async function refreshContext($: EngineInterface, withBreakdown = false): Promise<void> {
  const usage = await usageOf($, withBreakdown)
  if (usage === undefined) return
  const { context, rateLimits } = usage
  const segments = segmentsOf(context.breakdown?.categories)
  await update($, contextFill, previous => {
    const compactWindow = context.breakdown?.rawMaxTokens ?? previous.compactWindow
    const window = Math.min(compactWindow ?? context.window, context.window)
    const shownSegments = segments ?? previous.segments

    return {
      tokens: context.tokens,
      window,
      percent: context.tokens === undefined ? undefined : Math.round((context.tokens / window) * 100),
      ...(compactWindow === undefined ? {} : { compactWindow }),
      ...(shownSegments === undefined ? {} : { segments: shownSegments }),
    }
  })
  await update($, planUsage, () =>
    rateLimits.map(({ kind, percentUsed, resetsAt }) => ({
      kind,
      percentUsed,
      ...(resetsAt === undefined ? {} : { resetsAt }),
    })),
  )
}

async function usageOf($: EngineInterface, withBreakdown: boolean) {
  if (withBreakdown) {
    const detailed = await $.session.usage({ breakdown: 'summary' }).catch(() => undefined)
    if (detailed !== undefined) return detailed
  }
  try {
    return await $.session.usage()
  } catch {
    return undefined
  }
}

const REMOTE_NOTE: Partial<Record<RemoteControlState, string>> = {
  connecting: 'Connecting…',
  unavailable: 'Not available for this session',
  unknown: 'Not known: the desktop app did not answer',
}

async function refreshRemoteControl($: EngineInterface): Promise<void> {
  let state: RemoteControlState = 'unknown'
  try {
    const found = await $.mcp.call(SESSIONS_SERVER, 'get_session', { session_id: 'self' })
    if (!found.isError) state = remoteStateOf(textOf(found.content))
  } catch {
    state = 'unknown'
  }
  const settled = await update($, remoteControl, rc =>
    rc.isChanging ? rc : { state, isChanging: false },
  )
  if (settled.state === 'connecting') pollWhileConnecting($)
}

export async function setRemoteControl($: EngineInterface, enabled: boolean): Promise<void> {
  await update($, remoteControl, rc => ({ state: rc.state, isChanging: true }))
  let error: string | undefined
  try {
    const changed = await $.mcp.call(SESSIONS_SERVER, 'set_remote_control', {
      session_id: 'self',
      enabled,
    })
    if (changed.isError) error = textOf(changed.content) || 'The desktop app refused the change.'
  } catch (thrown) {
    error = thrown instanceof Error ? thrown.message : 'The desktop app could not be reached.'
  }
  await update($, remoteControl, rc => ({ state: rc.state, isChanging: false }))
  await refreshRemoteControl($)
  if (error !== undefined) {
    await update($, remoteControl, rc => ({ ...rc, error: error.replace(/\s+/g, ' ').trim() }))
  }
}

function pollWhileConnecting($: EngineInterface): void {
  if (connectingPoll) return
  let polls = 0
  connectingPoll = $.clock.every(CONNECTING_POLL_MS, () => {
    polls += 1
    void read($, remoteControl).then(rc => {
      if (rc.state !== 'connecting' || polls > CONNECTING_POLLS) {
        connectingPoll?.cancel()
        connectingPoll = undefined
        return
      }
      return refreshRemoteControl($)
    })
  })
}

function textOf(content: { type: string; text?: string }[]): string {
  return content
    .map(block => block.text ?? '')
    .join('\n')
    .trim()
}

export function remoteStateOf(text: string): RemoteControlState {
  const fields = jsonOf(text)
  const named = fields?.remoteControlState ?? fields?.state
  if (named === 'on' || named === 'off' || named === 'connecting' || named === 'unavailable') {
    return named
  }
  if (typeof fields?.remoteControlActive === 'boolean') {
    return fields.remoteControlActive ? 'on' : 'off'
  }

  return 'unknown'
}

function jsonOf(text: string): Record<string, unknown> | undefined {
  try {
    const parsed: unknown = JSON.parse(text)

    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : undefined
  } catch {
    return undefined
  }
}

const LIMIT_NAMES: Record<string, string> = {
  five_hour: '5h',
  seven_day: 'Week',
  spend_limit: 'Spend',
}

function labelWidth(limits: PlanLimit[]): number {
  return Math.max(...limits.map(limit => limitName(limit.kind).length))
}

function limitName(kind: string): string {
  return LIMIT_NAMES[kind] ?? kind.replace(/_/g, ' ')
}

export function untilReset(resetsAt: string, at: number): string {
  const ms = Date.parse(resetsAt) - at
  if (!Number.isFinite(ms) || ms <= 0) return 'a moment'
  const minutes = Math.ceil(ms / 60_000)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ${String(minutes % 60).padStart(2, '0')}m`

  return `${Math.floor(hours / 24)}d ${hours % 24}h`
}

function fillColor(percent: number): 'success' | 'warning' | 'error' {
  if (percent >= 85) return 'error'
  if (percent >= 60) return 'warning'

  return 'success'
}

export function tokens(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
  if (count >= 1_000) return `${(count / 1_000).toFixed(1).replace(/\.0$/, '')}K`

  return String(count)
}

function share(count: number, window: number): string {
  return window === 0 ? '—' : `${((count / window) * 100).toFixed(1)}%`
}

function segmentsOf(
  categories: { name: string; tokens: number; color: string; kind: string }[] | undefined,
): ContextSegment[] | undefined {
  if (categories === undefined) return undefined
  const shown = categories.filter(c => c.kind !== 'deferred' && c.tokens > 0)
  const ordered = [
    ...shown.filter(c => c.kind === 'used'),
    ...shown.filter(c => c.kind === 'buffer'),
    ...shown.filter(c => c.kind === 'free'),
  ]

  return ordered.map(({ name, tokens: count, color, kind }) => ({
    name,
    tokens: count,
    color,
    kind: kind === 'used' || kind === 'buffer' ? kind : 'free',
  }))
}

type Cell = { glyph: string; cells: number; color?: string }

export function segmentCells(
  segments: ContextSegment[],
  percent: number,
  window: number,
  cells: number,
): Cell[] {
  const used = segments.filter(segment => segment.kind === 'used')
  const usedTokens = used.reduce((sum, segment) => sum + segment.tokens, 0)
  const usedCells = Math.round((Math.min(Math.max(percent, 0), 100) / 100) * cells)
  const runs: Cell[] = []
  let counted = 0
  let drawn = 0
  for (const segment of used) {
    counted += segment.tokens
    const edge = usedTokens === 0 ? 0 : Math.round((counted / usedTokens) * usedCells)
    if (edge > drawn) runs.push({ glyph: '█', cells: edge - drawn, color: segment.color })
    drawn = Math.max(drawn, edge)
  }
  const bufferTokens = segments
    .filter(segment => segment.kind === 'buffer')
    .reduce((sum, segment) => sum + segment.tokens, 0)
  const bufferEdge = window === 0 ? drawn : Math.min(cells, drawn + Math.round((bufferTokens / window) * cells))
  if (bufferEdge > drawn) runs.push({ glyph: '▒', cells: bufferEdge - drawn })
  drawn = Math.max(drawn, bufferEdge)
  if (drawn < cells) runs.push({ glyph: '░', cells: cells - drawn })

  return runs
}

function spinnerAt(at: number): string {
  return SPINNER[Math.floor(at / TICK_MS) % SPINNER.length] ?? '●'
}

function timerColor(ms: number): 'warning' | 'error' | undefined {
  if (ms >= VERY_SLOW_MS) return 'error'
  if (ms >= SLOW_MS) return 'warning'

  return undefined
}

function alertWhenDone($: EngineInterface, call: FinishedCall): void {
  if (call.isAgent) return
  const what = `${call.tool}${call.label ? ` · ${clip(call.label, 50)}` : ''}`
  if (call.hasFailed) {
    $.ui.toast(`✗ ${what} failed`)
  } else if (call.ms >= SLOW_MS) {
    $.ui.toast(`✓ ${what} finished in ${duration(call.ms)}`)
  }
}

export function turnSummary(ms: number, calls: number, failures: number): string {
  const failed = failures > 0 ? ` · ${failures} failed` : ''

  return `⏱ ${duration(ms)} · ${calls} tool call${calls === 1 ? '' : 's'}${failed}`
}

function startTicker($: EngineInterface): void {
  if (ticker) return
  ticker = $.clock.every(TICK_MS, () => {
    void $.clock.now().then(t => update($, now, () => t))
  })
}

function stopTicker(): void {
  ticker?.cancel()
  ticker = undefined
}

function showStatus($: EngineInterface, calls: RunningCall[]): void {
  const last = calls.at(-1)
  $.ui.status(
    last ? clip(`● ${last.tool}${last.label ? `: ${last.label}` : ''}`, 60) : undefined,
  )
}

function args(e: ToolCallInput): Record<string, unknown> {
  return e as unknown as Record<string, unknown>
}

export function applyPlanUpdate(
  steps: Step[],
  input: Record<string, unknown>,
): Step[] {
  let next = steps
  if (Array.isArray(input.items)) {
    next = input.items
      .filter(
        (item): item is { content: string; status?: string } =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as { content?: unknown }).content === 'string',
      )
      .map(item => ({ content: item.content, status: toStatus(item.status) }))
  }
  if (input.advance === true) {
    const current = next.findIndex(s => s.status === 'in_progress')
    const following = next.findIndex(
      (s, i) => i > current && s.status === 'pending',
    )
    next = next.map((s, i) =>
      i === current
        ? { ...s, status: 'completed' }
        : i === following
          ? { ...s, status: 'in_progress' }
          : s,
    )
  }
  if (Array.isArray(input.done)) {
    const done = new Set(input.done.filter(n => typeof n === 'number'))
    next = next.map((s, i) => (done.has(i + 1) ? { ...s, status: 'completed' } : s))
  }
  if (typeof input.start === 'number') {
    const start = input.start
    next = next.map((s, i) => (i + 1 === start ? { ...s, status: 'in_progress' } : s))
  }

  return next
}

function toStatus(value: unknown): StepStatus {
  return value === 'completed' || value === 'in_progress' ? value : 'pending'
}

export function shortToolName(tool: string): string {
  const parts = tool.split('__')

  return tool.startsWith('mcp__') && parts.length >= 3
    ? (parts.at(-1) ?? tool)
    : tool
}

export function labelOf(e: ToolCallInput): string {
  const a = args(e)
  const text = (key: string) =>
    typeof a[key] === 'string' ? (a[key] as string) : undefined
  const file = text('file_path') ?? text('notebook_path')
  const named = labelForSessionsAndAgents(shortToolName(e.tool), text)
  const label =
    named ??
    text('description') ??
    text('command') ??
    (file ? file.split(/[\\/]/).at(-1) : undefined) ??
    text('pattern') ??
    text('skill') ??
    text('query') ??
    text('url') ??
    text('action') ??
    text('title') ??
    text('name') ??
    ''

  return label.replace(/\s+/g, ' ').trim()
}

function labelForSessionsAndAgents(
  tool: string,
  text: (key: string) => string | undefined,
): string | undefined {
  switch (tool) {
    case 'Agent': {
      const kind = text('subagent_type')
      const what = text('description')

      return kind && what ? `${kind}: ${what}` : undefined
    }
    case 'SendMessage': {
      const to = text('to')
      const about = text('summary')
      if (!to) return undefined

      return about ? `to ${to}: ${about}` : `to ${to}`
    }
    case 'send_message': {
      const to = text('session_id')

      return to ? `to ${to}` : undefined
    }
    case 'start_session':
      return text('title') ?? (text('proposal_id') ? `start ${text('proposal_id')}` : undefined)
    case 'hand_off_to_session':
      return text('title')
    case 'dismiss_task':
      return text('task_id')
    default:
      return undefined
  }
}

const NOT_ARGUMENTS = new Set(['tool', 'tool_use_id', 'agentId', 'requestMeta', 'consent'])
const DETAIL_LINES = 10
const DETAIL_CHARS = 400

export function detailsOf(e: ToolCallInput): string[] {
  return Object.entries(args(e))
    .filter(([key, value]) => !NOT_ARGUMENTS.has(key) && value !== undefined)
    .slice(0, DETAIL_LINES)
    .map(([key, value]) => {
      const text = typeof value === 'string' ? value : JSON.stringify(value)
      const flat = (text ?? '').replace(/\s+/g, ' ').trim()

      return `${key}: ${clip(flat, DETAIL_CHARS)}`
    })
}

function legendNameWidth(segments: ContextSegment[]): number {
  return Math.max(0, ...segments.map(segment => Math.min(segment.name.length, LEGEND_NAME_MAX)))
}

const EIGHTHS = ['', '▏', '▎', '▍', '▌', '▋', '▊', '▉']

export function fineBar(percent: number, cells: number): { filled: string; empty: string } {
  const eighths = Math.round((Math.min(Math.max(percent, 0), 100) / 100) * cells * 8)
  const whole = Math.floor(eighths / 8)
  const part = EIGHTHS[eighths % 8] ?? ''
  const used = whole + (part === '' ? 0 : 1)

  return { filled: '█'.repeat(whole) + part, empty: '░'.repeat(cells - used) }
}

function bar(done: number, total: number, cells: number): string {
  const filled = total === 0 ? 0 : Math.round((done / total) * cells)

  return '█'.repeat(filled) + '░'.repeat(cells - filled)
}

function clip(text: string, max: number): string {
  const room = Math.max(8, max)

  return text.length <= room ? text : `${text.slice(0, room - 1)}…`
}

function duration(ms: number): string {
  const s = Math.floor(ms / 1000)
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)

  return `${m}m ${String(s % 60).padStart(2, '0')}s`
}
