import { expect, mock, test } from 'claude-code/testing'

import { fineBar } from '../hooks/register'

const PANE = {
  plugin: 'session-progress',
  component: 'Pane',
  requestId: 'progress',
  props: {
    title: '🏃 Progress',
    isFocused: false,
    bodyColumns: 50,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 30 },
    view: {},
  },
} as const

const BAND = {
  plugin: 'session-progress',
  component: 'AbovePrompt',
  requestId: 'progress',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: true,
    maxRows: 3,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 3 },
  },
} as const

const SURFACES = ['terminal', 'desktop', 'vscode', 'mobile'] as const

type Usage = {
  tokens?: number
  percent?: number
  window?: number
  rateLimits?: { kind: string; percentUsed: number; resetsAt?: string }[]
  categories?: { name: string; tokens: number; color: string; kind: string; isDeferred: boolean }[]
  rawMaxTokens?: number
  failsBreakdown?: boolean
}

function engine(
  on: Parameters<Parameters<typeof test>[1]>[1],
  usage: (args: { breakdown?: string }) => Usage = () => ({}),
  opened: string[] = [],
) {
  const clock = mock.clock(on, { now: 1_000_000 })
  on('session.usage', (_, e) => {
    const args = (e ?? {}) as { breakdown?: string }
    const u = usage(args)
    if (u.failsBreakdown && args.breakdown !== undefined) throw new Error('no breakdown here')

    return {
      value: {
        startedAt: 0,
        rateLimits: u.rateLimits ?? [],
        context: {
          tokens: u.tokens,
          percent: u.percent,
          window: u.window ?? 200_000,
          ...(u.categories && args.breakdown !== undefined
            ? { breakdown: { categories: u.categories, ...(u.rawMaxTokens ? { rawMaxTokens: u.rawMaxTokens } : {}) } }
            : {}),
        },
      },
    } as never
  })
  on('command.register', () => ({ value: { command: 'progress' } }))
  on('ui.open', (_, e) => {
    opened.push(`${e.id} ${e.title}`)

    return { value: { isPlaced: true } }
  })
  on('ui.status', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('tool.call', async (_, e) => {
    if (e.tool === 'Write') return { deny: 'refused' }
    if (e.tool === 'Bash' && e.command === 'slow') await clock.sleep(65_000)
    if (e.tool === 'Bash' && e.command === 'bg') {
      return { result: { stdout: '', stderr: '', interrupted: false, backgroundTaskId: 'bash-1' } }
    }

    return { result: {} }
  })

  return clock
}

test('the pane opens when a session starts', async ($, on) => {
  const opened: string[] = []
  engine(on, undefined, opened)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(opened).toEqual(['progress 🏃 Progress'])
})

test('an empty session says so on every surface', async ($, on) => {
  engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect(await ui.find({ type: 'Text', text: /No task list/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Nothing running/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /No tool calls yet/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Measured after the next reply/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Shown after the next reply/ })).toBeDefined()
    await ui.unmount()
  }
})

test('the pane shows how full the context is as one bar', async ($, on) => {
  let usage: Usage = {}
  engine(on, () => usage)
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  usage = { tokens: 82_400, percent: 41 }
  await $.turn.start({ text: 'go', turnId: 't1' })
  await $.turn.complete({
    answer: 'Done.', durationMs: 1_000, isAborted: false, turnId: 't1', reason: 'answer',
  } as never)

  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: 'Text', text: /% used/ }))?.text).toBe('41% used')
    expect((await ui.find({ type: 'Text', text: / \/ / }))?.text).toBe('82.4K / 200K')
    expect((await ui.find({ type: 'Text', text: /^█/ }))?.text).toBe(`${'█'.repeat(12)}${'░'.repeat(18)}`)
    expect(await ui.find({ type: 'Text', text: /■/ })).toBeUndefined()
    await ui.unmount()
  }

  usage = { tokens: 120_000, percent: 60 }
  await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /% used/ }))?.text).toBe('60% used')
  expect((await ui.find({ type: 'Text', text: /^█/ }))?.text).toBe(`${'█'.repeat(18)}${'░'.repeat(12)}`)
  await ui.unmount()
})

test('a finished call is listed under Recent with its label', async ($, on) => {
  engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })

  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...PANE, surface })
    const row = await ui.find({ type: 'Button', text: /Bash .*List files/ })
    expect(row?.text).toBe('▸ ✓ $ Bash 0s · List files')
    expect(await ui.find({ type: 'Text', text: /Nothing running/ })).toBeDefined()
    await ui.unmount()
  }
})

test('clicking a row shows its full details, clicking again hides them', async ($, on) => {
  engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({
    tool: 'Bash',
    command: 'dotnet test   --filter Category=Slow',
    description: 'Run the slow tests',
  })

  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...PANE, surface })
    const row = await ui.find({ type: 'Button', text: /Bash/ })
    expect(await ui.find({ type: 'Text', text: /^command:/ })).toBeUndefined()

    await ui.press({ key: row!.key! })
    expect((await ui.find({ type: 'Button', text: /Bash/ }))?.text).toBe('▾ ✓ $ Bash 0s · Run the slow tests')
    expect((await ui.find({ type: 'Text', text: /^command:/ }))?.text).toBe('command: dotnet test --filter Category=Slow')
    expect((await ui.find({ type: 'Text', text: /^description:/ }))?.text).toBe('description: Run the slow tests')

    await ui.press({ key: row!.key! })
    expect(await ui.find({ type: 'Text', text: /^command:/ })).toBeUndefined()
    await ui.unmount()
  }
})

test('session, message, agent and skill calls get a readable label', async ($, on) => {
  engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const calls = [
    { tool: 'mcp__ccd_session__start_session', title: 'Fix the flaky test', prompt: 'long brief', initiation: 'user_asked' },
    { tool: 'mcp__ccd_session__start_session', proposal_id: 'task_ab12' },
    { tool: 'mcp__ccd_session__hand_off_to_session', title: 'Finish the docs', remaining_plan: 'x' },
    { tool: 'mcp__ccd_session__dismiss_task', task_id: 'task_cd34' },
    { tool: 'SendMessage', to: 'researcher', summary: 'assign task 1', message: 'start' },
    { tool: 'SendMessage', to: 'main', message: 'done' },
    { tool: 'mcp__ccd_session_mgmt__send_message', session_id: 'local_123', message: 'hi' },
    { tool: 'Agent', subagent_type: 'Explore', description: 'Find the callers', prompt: 'look' },
    { tool: 'Agent', description: 'Check the docs', prompt: 'look' },
    { tool: 'Skill', skill: 'end-of-day' },
  ]
  for (const call of calls) await $.tool.call(call as never)

  const ui = await $.ui.mount({
    ...PANE,
    props: { ...PANE.props, bodyColumns: 100 },
    surface: 'desktop',
  })
  const label = async (pattern: RegExp) =>
    (await ui.find({ type: 'Button', text: pattern }))?.text?.replace(/^▸ ✓ /, '')
  expect(await label(/Fix the flaky/)).toBe('⇄ start_session 0s · Fix the flaky test')
  expect(await label(/task_ab12/)).toBe('⇄ start_session 0s · start task_ab12')
  expect(await label(/Finish the docs/)).toBe('⇄ hand_off_to_session 0s · Finish the docs')
  expect(await label(/task_cd34/)).toBe('⇄ dismiss_task 0s · task_cd34')
  expect(await label(/researcher/)).toBe('⇄ SendMessage 0s · to researcher: assign task 1')
  expect(await label(/to main/)).toBe('⇄ SendMessage 0s · to main')
  expect(await label(/local_123/)).toBe('⇄ send_message 0s · to local_123')
  expect(await label(/callers/)).toBe('◆ Agent 0s · Explore: Find the callers')
  expect(await label(/Check the docs/)).toBe('◆ Agent 0s · Check the docs')
  expect(await label(/end-of-day/)).toBe('★ Skill 0s · end-of-day')
  await ui.unmount()
})

test('a long call shows under Running now with its time going up', async ($, on) => {
  const clock = engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const call = $.tool.call({ tool: 'Bash', command: 'slow', description: 'Run the tests' })
  await clock.settle()

  let ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Button', text: /Bash/ }))?.text).toBe('▸ ⠋ $ Bash 0s')
  expect(await ui.find({ type: 'Text', text: /Run the tests/ })).toBeDefined()
  await ui.unmount()

  await clock.advance(3_000)
  ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Button', text: /Bash/ }))?.text).toBe('▸ ⠦ $ Bash 3s')
  await ui.unmount()

  await clock.advance(62_000)
  await call
  ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /Nothing running/ })).toBeDefined()
  expect((await ui.find({ type: 'Button', text: /✓ \$ Bash/ }))?.text).toBe('▸ ✓ $ Bash 1m 05s · Run the tests')
  await ui.unmount()
})

test('the band shows the plan and the running call, and nothing when idle', async ($, on) => {
  const clock = engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  let ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /thinking|Bash/ })).toBeUndefined()
  await ui.unmount()

  await $.tool.call({
    tool: 'mcp__ccd_turn__update_plan',
    items: [
      { content: 'Read the code', status: 'completed' },
      { content: 'Run the tests', status: 'in_progress' },
    ],
  } as never)
  const call = $.tool.call({ tool: 'Bash', command: 'slow', description: 'Run the tests' })
  await clock.advance(2_000)

  for (const surface of SURFACES) {
    ui = await $.ui.mount({ ...BAND, surface })
    const row = await ui.find({ type: 'Text', text: /1\/2/ })
    expect(row?.text).toBe('█████░░░░░ 1/2  ⠼ $ Bash 2s · Run the tests')
    await ui.unmount()
  }

  await clock.advance(63_000)
  await call
  await $.tool.call({ tool: 'mcp__ccd_turn__wrap_up', recap: 'done' } as never)
  ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /thinking|Bash|1\/2|2\/2/ })).toBeUndefined()
  await ui.unmount()
})

test('an unfinished plan shows only while Claude works', async ($, on) => {
  engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({
    tool: 'mcp__ccd_turn__update_plan',
    items: [
      { content: 'Move the progress', status: 'in_progress' },
      { content: 'Stop the pane opening', status: 'pending' },
      { content: 'Test the mod', status: 'pending' },
    ],
  } as never)

  let ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /0\/3/ }))?.text).toBe('░░░░░░░░░░ 0/3  thinking')
  await ui.unmount()

  ui = await $.ui.mount({
    ...BAND,
    props: { ...BAND.props, isWorking: false },
    surface: 'desktop',
  })
  expect(await ui.find({ type: 'Text', text: /0\/3|thinking/ })).toBeUndefined()
  await ui.unmount()
})

test('a refused call is marked as failed', async ($, on) => {
  engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Write', file_path: 'D:\\notes\\a.md', content: 'x' })

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const row = await ui.find({ type: 'Button', text: /Write/ })
  expect(row?.text).toBe('▸ ✗ ✎ Write 0s · a.md')
  await ui.unmount()
})

test('the task list follows items and advance, and wrap-up checks off every step', async ($, on) => {
  engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({
    tool: 'mcp__ccd_turn__update_plan',
    items: [
      { content: 'Read the code', status: 'in_progress' },
      { content: 'Write the change', status: 'pending' },
      { content: 'Run the tests', status: 'pending' },
    ],
  } as never)
  await $.tool.call({ tool: 'mcp__ccd_turn__update_plan', advance: true } as never)

  let ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /Read the code/ }))?.text).toBe('✓ Read the code')
  expect((await ui.find({ type: 'Text', text: /Write the change/ }))?.text).toBe('● Write the change')
  expect((await ui.find({ type: 'Text', text: /Run the tests/ }))?.text).toBe('○ Run the tests')
  expect(await ui.find({ type: 'Text', text: /update_plan/ })).toBeUndefined()
  await ui.unmount()

  await $.tool.call({ tool: 'mcp__ccd_turn__wrap_up', recap: 'done' } as never)
  ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /Write the change/ }))?.text).toBe('✓ Write the change')
  expect((await ui.find({ type: 'Text', text: /Run the tests/ }))?.text).toBe('✓ Run the tests')
  expect((await ui.find({ type: 'Text', text: /3 of 3/ }))?.text).toBe('████████████████████ 3 of 3 done')
  await ui.unmount()
})

test('a pop-up says when a long call finishes or a call fails', async ($, on) => {
  const clock = engine(on)
  const toasts: string[] = []
  on('ui.toast', (_, e) => {
    toasts.push(e.text)

    return { value: undefined }
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })
  expect(toasts).toEqual([])

  const slow = $.tool.call({ tool: 'Bash', command: 'slow', description: 'Run the tests' })
  await clock.advance(65_000)
  await slow
  await $.tool.call({ tool: 'Write', file_path: 'D:/notes/a.md', content: 'x' })

  expect(toasts).toEqual([
    '✓ Bash · Run the tests finished in 1m 05s',
    '✗ Write · a.md failed',
  ])
})

test('each answer gets a line with its time and tool calls', async ($, on) => {
  engine(on)
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  await $.turn.start({ text: 'go', turnId: 't1' })
  await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })
  await $.tool.call({ tool: 'Write', file_path: 'D:/notes/a.md', content: 'x' })
  const done = await $.turn.complete({
    answer: 'All done.', durationMs: 130_000, isAborted: false, turnId: 't1', reason: 'answer',
  } as never)
  expect(done.text).toBe('⏱ 2m 10s · 2 tool calls · 1 failed')

  await $.turn.start({ text: 'thanks', turnId: 't2' })
  const quiet = await $.turn.complete({
    answer: 'You are welcome.', durationMs: 3_000, isAborted: false, turnId: 't2', reason: 'answer',
  } as never)
  expect(quiet.text).toBe('You are welcome.')
})

test('a task notification ends the background work it names, even without the turn-end event', async ($, on) => {
  engine(on)
  const toasts: string[] = []
  on('ui.toast', (_, e) => {
    toasts.push(e.text)

    return { value: undefined }
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'bg', description: 'Run the tests', run_in_background: true } as never)

  await $.prompt.submit({
    text: '<task-notification><task-id>other-9</task-id><status>completed</status></task-notification>',
    wait: false, origin: { kind: 'task-notification' },
  } as never)
  let ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /^In background/ })).toBeDefined()
  await ui.unmount()

  await $.prompt.submit({ text: 'bash-1 is done', wait: false, origin: { kind: 'composer' } } as never)
  ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /^In background/ })).toBeDefined()
  await ui.unmount()

  await $.prompt.submit({
    text: '<task-notification><task-id>bash-1</task-id><status>completed</status></task-notification>',
    wait: false, origin: { kind: 'task-notification' },
  } as never)
  ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /^In background/ })).toBeUndefined()
  await ui.unmount()
  expect(toasts).toEqual(['✓ Bash · Run the tests finished in the background'])
})

test('stopping background work removes it without a pop-up', async ($, on) => {
  engine(on)
  const toasts: string[] = []
  on('ui.toast', (_, e) => {
    toasts.push(e.text)

    return { value: undefined }
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'bg', description: 'Run the tests', run_in_background: true } as never)
  await $.tool.call({ tool: 'TaskStop', task_id: 'bash-1' } as never)

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /^In background/ })).toBeUndefined()
  await ui.unmount()
  expect(toasts).toEqual([])
})

test('an ordinary agent is not taken for background work', async ($, on) => {
  engine(on)
  on('tool.call', { tool: 'Agent' }, () => ({ result: { agentId: 'a-1', content: [] } }) as never)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Agent', description: 'Find the callers', prompt: 'look' } as never)

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /^In background/ })).toBeUndefined()
  expect((await ui.find({ type: 'Button', text: /Agent/ }))?.text).toBe('▸ ✓ ◆ Agent 0s · Find the callers')
  await ui.unmount()
})

test('calls made while a skill runs are drawn as a tree under it', async ($, on) => {
  engine(on)
  on('prompt.submit', (_, e) => ({ text: e.text }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Read', file_path: 'D:/a/before.md' } as never)
  await $.tool.call({ tool: 'Skill', skill: 'end-of-day' } as never)
  await $.tool.call({ tool: 'Bash', command: 'git log', description: 'List commits' })
  await $.tool.call({ tool: 'Read', file_path: 'D:/a/lessons.md' } as never)
  await $.tool.call({ tool: 'Bash', command: 'agent-step', description: 'Agent work', agentId: 'ag-1' } as never)

  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...PANE, props: { ...PANE.props, bodyColumns: 80 }, surface })
    const rows = (await ui.findAll({ type: 'Button' })).map(b => b.text)
    expect(rows).toEqual([
      '▸ ✓ $ Bash (agent) 0s · Agent work',
      '▾ ✓ ★ Skill 0s · end-of-day · 2 calls',
      '  ├ ▸ ✓ $ Bash 0s · List commits',
      '  └ ▸ ✓ ≡ Read 0s · lessons.md',
      '▸ ✓ ≡ Read 0s · before.md',
    ])
    await ui.unmount()
  }

  await $.prompt.submit({ text: 'thanks', wait: false, origin: { kind: 'composer' } } as never)
  await $.tool.call({ tool: 'Glob', pattern: '*.md' } as never)
  const ui = await $.ui.mount({ ...PANE, props: { ...PANE.props, bodyColumns: 80 }, surface: 'desktop' })
  expect((await ui.findAll({ type: 'Button' })).map(b => b.text)[0]).toBe('▸ ✓ ⌕ Glob 0s · *.md')
  await ui.unmount()
})

test('the line above the message box names the skill a call runs under', async ($, on) => {
  const clock = engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Skill', skill: 'end-of-day' } as never)
  const slow = $.tool.call({ tool: 'Bash', command: 'slow', description: 'Run the tests' })
  await clock.advance(2_000)

  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect((await band.find({ type: 'Text', text: /end-of-day/ }))?.text).toBe('★ end-of-day › ⠼ $ Bash 2s · Run the tests')
  await band.unmount()
  await clock.advance(63_000)
  await slow
})

test('a finished skill starts folded and a click unfolds and folds it', async ($, on) => {
  engine(on)
  on('prompt.submit', (_, e) => ({ text: e.text }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Skill', skill: 'end-of-day' } as never)
  await $.tool.call({ tool: 'Bash', command: 'git log', description: 'List commits' })
  await $.tool.call({ tool: 'Read', file_path: 'D:/a/lessons.md' } as never)
  await $.prompt.submit({ text: 'next thing', wait: false, origin: { kind: 'composer' } } as never)

  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...PANE, props: { ...PANE.props, bodyColumns: 80 }, surface })
    const rows = async () => (await ui.findAll({ type: 'Button' })).map(b => b.text)
    expect(await rows()).toEqual(['▸ ✓ ★ Skill 0s · end-of-day · 2 calls'])

    const skillRow = await ui.find({ type: 'Button', text: /Skill/ })
    await ui.press({ key: skillRow!.key! })
    expect(await rows()).toEqual([
      '▾ ✓ ★ Skill 0s · end-of-day · 2 calls',
      '  ├ ▸ ✓ $ Bash 0s · List commits',
      '  └ ▸ ✓ ≡ Read 0s · lessons.md',
    ])

    await ui.press({ key: skillRow!.key! })
    expect(await rows()).toEqual(['▸ ✓ ★ Skill 0s · end-of-day · 2 calls'])
    await ui.unmount()
  }
})

test('background work with no task id is ended by the call id its notification names', async ($, on) => {
  let watchId = ''
  on('tool.call', { tool: 'Bash' }, (_, e, next) => {
    if (e.command === 'watch') watchId = e.tool_use_id

    return next(e)
  })
  engine(on)
  const toasts: string[] = []
  on('ui.toast', (_, e) => {
    toasts.push(e.text)

    return { value: undefined }
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'watch', description: 'Watch the log', run_in_background: true } as never)
  await $.tool.call({ tool: 'Bash', command: 'bg', description: 'Run the tests', run_in_background: true } as never)

  let ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /^ {2}Watch the log/ })).toBeDefined()
  await ui.unmount()

  await $.prompt.submit({
    text: `<task-notification><task-id>x</task-id><tool-use-id>${watchId}</tool-use-id><status>failed</status></task-notification>`,
    wait: false, origin: { kind: 'task-notification' },
  } as never)
  ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /^ {2}Watch the log/ })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: /^ {2}Run the tests/ })).toBeDefined()
  await ui.unmount()
  expect(toasts).toEqual(['✗ Bash · Watch the log failed in the background'])
})

test('a task id is matched whole, not as part of a longer id', async ($, on) => {
  engine(on)
  on('prompt.submit', (_, e) => ({ text: e.text }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'bg', description: 'Run the tests', run_in_background: true } as never)

  await $.prompt.submit({
    text: '<task-notification><task-id>bash-12</task-id><status>completed</status></task-notification>',
    wait: false, origin: { kind: 'task-notification' },
  } as never)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /^In background/ })).toBeDefined()
  await ui.unmount()
})

test('calls after the turn that loaded a skill are not drawn under it', async ($, on) => {
  engine(on)
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  await $.turn.start({ text: '/end-of-day', turnId: 't1' })
  await $.tool.call({ tool: 'Skill', skill: 'end-of-day' } as never)
  await $.tool.call({ tool: 'Bash', command: 'git log', description: 'List commits' })
  await $.turn.complete({ answer: 'Done.', durationMs: 1_000, isAborted: false, turnId: 't1', reason: 'answer' } as never)

  await $.turn.start({ text: 'notification', turnId: 't2' })
  await $.tool.call({ tool: 'Glob', pattern: '*.md' } as never)

  const ui = await $.ui.mount({ ...PANE, props: { ...PANE.props, bodyColumns: 80 }, surface: 'desktop' })
  expect((await ui.findAll({ type: 'Button' })).map(b => b.text)).toEqual([
    '▸ ✓ ⌕ Glob 0s · *.md',
    '▸ ✓ ★ Skill 0s · end-of-day · 1 call',
  ])
  await ui.unmount()
})

test('a refused task-list update leaves the plan as it was', async ($, on) => {
  on('tool.call', { tool: 'mcp__ccd_turn__update_plan' }, (_, e, next) =>
    (e as { advance?: boolean }).advance ? { deny: 'refused' } : next(e))
  engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({
    tool: 'mcp__ccd_turn__update_plan',
    items: [
      { content: 'Read the code', status: 'in_progress' },
      { content: 'Write the change', status: 'pending' },
    ],
  } as never)
  await $.tool.call({ tool: 'mcp__ccd_turn__update_plan', advance: true } as never)

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /Read the code/ }))?.text).toBe('● Read the code')
  expect((await ui.find({ type: 'Text', text: /Write the change/ }))?.text).toBe('○ Write the change')
  await ui.unmount()
})

function desktopApp(on: Parameters<Parameters<typeof test>[1]>[1], initial: string) {
  let state = initial
  const changes: unknown[] = []
  on('mcp.call', (_, e) => {
    if (e.tool === 'set_remote_control') {
      changes.push(e.args)
      state = e.args.enabled === true ? 'on' : 'off'

      return { value: { content: [{ type: 'text', text: JSON.stringify({ state }) }], isError: false } }
    }

    return {
      value: { content: [{ type: 'text', text: JSON.stringify({ remoteControlState: state }) }], isError: false },
    }
  })

  return { changes, set: (next: string) => (state = next) }
}

test('the pane shows Remote Control and a button turns it off and on', async ($, on) => {
  engine(on)
  const app = desktopApp(on, 'on')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const toggle = async () => (await ui.find({ type: 'Button', key: 'remote-control' }))?.props.label
  expect(await ui.find({ type: 'Text', text: /Remote Control/ })).toBeDefined()
  expect(await toggle()).toBe('Turn Remote Control off')
  expect((await ui.find({ type: 'Button', key: 'remote-control' }))?.text).toBe('[✓] Remote Control')

  await ui.press({ key: 'remote-control' })
  expect(app.changes).toEqual([{ session_id: 'self', enabled: false }])
  expect(await toggle()).toBe('Turn Remote Control on')
  expect((await ui.find({ type: 'Button', key: 'remote-control' }))?.text).toBe('[ ] Remote Control')

  await ui.press({ key: 'remote-control' })
  expect(app.changes.at(-1)).toEqual({ session_id: 'self', enabled: true })
  expect(await toggle()).toBe('Turn Remote Control off')
  await ui.unmount()
})

test('without the desktop app the state is unknown and there is no button', async ($, on) => {
  engine(on)
  on('mcp.call', () => {
    throw new Error('no such server')
  })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /Not known/ })).toBeDefined()
  expect(await ui.find({ type: 'Button', key: 'remote-control' })).toBeUndefined()
  await ui.unmount()
})

test('a session the app cannot bridge says so and offers no button', async ($, on) => {
  engine(on)
  desktopApp(on, 'unavailable')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /Not available for this session/ })).toBeDefined()
  expect(await ui.find({ type: 'Button', key: 'remote-control' })).toBeUndefined()
  await ui.unmount()
})

test('a change made outside the pane shows once the turn ends', async ($, on) => {
  engine(on)
  const app = desktopApp(on, 'off')
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  app.set('on')
  await $.turn.start({ text: 'go', turnId: 't1' })
  await $.turn.complete({
    answer: 'Done.', durationMs: 1_000, isAborted: false, turnId: 't1', reason: 'answer',
  } as never)

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Button', key: 'remote-control' }))?.props.label).toBe('Turn Remote Control off')
  await ui.unmount()
})

test('plan usage sits beside the context bar with how long until each window resets', async ($, on) => {
  const now = Date.UTC(2026, 11, 12, 10, 0)
  let usage: Usage = {}
  const clock = engine(on, () => usage)
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  await clock.set(now)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  usage = {
    tokens: 82_400,
    percent: 41,
    rateLimits: [
      { kind: 'five_hour', percentUsed: 42.5, resetsAt: new Date(now + 130 * 60_000).toISOString() },
      { kind: 'seven_day', percentUsed: 88, resetsAt: new Date(now + 50 * 3_600_000).toISOString() },
    ],
  }
  await $.turn.start({ text: 'go', turnId: 't1' })
  await $.turn.complete({
    answer: 'Done.', durationMs: 1_000, isAborted: false, turnId: 't1', reason: 'answer',
  } as never)

  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: 'Box', key: 'usage-five_hour' }))?.text).toBe(`5h████████▌${'░'.repeat(11)} 43% · resets in 2h 10m`)
    expect((await ui.find({ type: 'Box', key: 'usage-seven_day' }))?.text).toBe(`Week█████████████████▋${'░'.repeat(2)} 88% · resets in 2d 2h`)
    expect(JSON.stringify(await ui.drawn())).toContain('{"type":"Box","props":{"width":5},"children":[{"type":"Text","children":["5h"]}]}')
    expect(await ui.find({ type: 'Text', text: /Shown after the next reply/ })).toBeUndefined()
    await ui.unmount()
  }
})

const CATEGORIES = [
  { name: 'Messages', tokens: 20_000, color: 'suggestion', kind: 'used', isDeferred: false },
  { name: 'Free space', tokens: 137_000, color: 'inactive', kind: 'free', isDeferred: false },
  { name: 'System tools', tokens: 10_000, color: 'warning', kind: 'used', isDeferred: false },
  { name: 'Autocompact buffer', tokens: 33_000, color: 'inactive', kind: 'buffer', isDeferred: false },
  { name: 'MCP tools (deferred)', tokens: 5_000, color: 'inactive', kind: 'deferred', isDeferred: true },
]

function turnHooks(on: Parameters<Parameters<typeof test>[1]>[1]) {
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
}

async function endTurn($: Parameters<Parameters<typeof test>[1]>[0]) {
  await $.turn.start({ text: 'go', turnId: 't1' })
  await $.turn.complete({
    answer: 'Done.', durationMs: 1_000, isAborted: false, turnId: 't1', reason: 'answer',
  } as never)
}

test('the context bar is split by category and its legend shows only on hover', async ($, on) => {
  let usage: Usage = {}
  engine(on, () => usage)
  turnHooks(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  usage = { tokens: 30_000, percent: 15, categories: CATEGORIES }
  await endTurn($)

  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: 'Text', text: /^█/ }))?.text).toBe(`█████▒▒▒▒▒${'░'.repeat(20)}`)
    expect((await ui.find({ type: 'Text', text: /% used/ }))?.text).toBe('15% used')

    const hidden = (await ui.findAll({ type: 'Box' })).filter(box => box.props.display === 'none')
    expect(hidden).toHaveLength(1)
    expect(JSON.stringify(await ui.drawn())).toContain('"display":"none"},"hover":{"display":"flex"}')
    const rows = await ui.findAll({ type: 'Text', text: /^■ / })
    expect(rows.map(row => row.text)).toEqual([
      '■ Messages', '■ System tools', '■ Autocompact buffer', '■ Free space',
    ])
    expect(await ui.find({ type: 'Text', text: /^20K$/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /^10\.0%$/ })).toBeDefined()
    expect(JSON.stringify(await ui.drawn())).toContain('{"type":"Box","props":{"width":8,"justifyContent":"flex-end"},"children":[{"type":"Text","props":{"tabular":true,"dimColor":true},"children":["20K"]}]}')
    expect(await ui.find({ type: 'Text', text: /deferred/ })).toBeUndefined()
    await ui.unmount()
  }
})

test('usage bars fill in eighths of a cell so close percents still differ', async () => {
  expect(fineBar(15, 20)).toEqual({ filled: '███', empty: '░'.repeat(17) })
  expect(fineBar(22, 20)).toEqual({ filled: '████▍', empty: '░'.repeat(15) })
  expect(fineBar(0, 20)).toEqual({ filled: '', empty: '░'.repeat(20) })
  expect(fineBar(130, 20)).toEqual({ filled: '█'.repeat(20), empty: '' })
})

test('the coloured part of the bar always matches the percent used', async ($, on) => {
  let usage: Usage = {}
  engine(on, () => usage)
  turnHooks(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  usage = { tokens: 120_000, percent: 12, window: 1_000_000, categories: CATEGORIES, rawMaxTokens: 400_000 }
  await endTurn($)

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /^█/ }))?.text).toBe(`█████████▒▒${'░'.repeat(19)}`)
  expect(await ui.find({ type: 'Text', text: /^5\.0%$/ })).toBeDefined()
  await ui.unmount()
})

test('the percent used is measured against the auto-compact window, not the model maximum', async ($, on) => {
  let usage: Usage = {}
  engine(on, () => usage)
  turnHooks(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  usage = { tokens: 176_300, percent: 18, window: 1_000_000, categories: CATEGORIES, rawMaxTokens: 400_000 }
  await endTurn($)
  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: 'Text', text: /% used/ }))?.text).toBe('44% used')
    expect((await ui.find({ type: 'Text', text: / \/ / }))?.text).toBe('176.3K / 400K')
    await ui.unmount()
  }

  usage = { tokens: 200_000, percent: 20, window: 1_000_000 }
  await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })
  const afterCall = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await afterCall.find({ type: 'Text', text: /% used/ }))?.text).toBe('50% used')
  expect((await afterCall.find({ type: 'Text', text: / \/ / }))?.text).toBe('200K / 400K')
  await afterCall.unmount()

  usage = { tokens: 300_000, percent: 30, window: 1_000_000, categories: CATEGORIES, rawMaxTokens: 1_000_000 }
  await endTurn($)
  const raised = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await raised.find({ type: 'Text', text: /% used/ }))?.text).toBe('30% used')
  expect((await raised.find({ type: 'Text', text: / \/ / }))?.text).toBe('300K / 1M')
  await raised.unmount()
})

test('a switch to a model smaller than the known auto-compact window uses the model window', async ($, on) => {
  let usage: Usage = {}
  engine(on, () => usage)
  turnHooks(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  usage = { tokens: 100_000, percent: 10, window: 1_000_000, categories: CATEGORIES, rawMaxTokens: 400_000 }
  await endTurn($)

  usage = { tokens: 100_000, percent: 50, window: 200_000 }
  await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /% used/ }))?.text).toBe('50% used')
  expect((await ui.find({ type: 'Text', text: / \/ / }))?.text).toBe('100K / 200K')
  await ui.unmount()
})

test('a compacted context with no reply yet says it is not measured', async ($, on) => {
  let usage: Usage = {}
  engine(on, () => usage)
  turnHooks(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  usage = { tokens: 176_300, percent: 18, window: 1_000_000, categories: CATEGORIES, rawMaxTokens: 400_000 }
  await endTurn($)

  usage = { window: 1_000_000, categories: CATEGORIES, rawMaxTokens: 400_000 }
  await endTurn($)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /Measured after the next reply/ })).toBeDefined()
  await ui.unmount()
})

test('a tool call reads plain usage, and only session start and turn end ask for the breakdown', async ($, on) => {
  const asked: (string | undefined)[] = []
  engine(on, args => {
    asked.push(args.breakdown)

    return { tokens: 30_000, percent: 15, categories: CATEGORIES }
  })
  turnHooks(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })
  await endTurn($)

  expect(asked).toEqual(['summary', undefined, 'summary'])
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /^█/ }))?.text).toBe(`█████▒▒▒▒▒${'░'.repeat(20)}`)
  await ui.unmount()
})

test('when the breakdown fails, context and usage still come from the plain read', async ($, on) => {
  engine(on, () => ({
    tokens: 82_400,
    percent: 41,
    categories: CATEGORIES,
    failsBreakdown: true,
    rateLimits: [{ kind: 'five_hour', percentUsed: 10 }],
  }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /% used/ }))?.text).toBe('41% used')
  expect((await ui.find({ type: 'Text', text: /^█/ }))?.text).toBe(`${'█'.repeat(12)}${'░'.repeat(18)}`)
  expect(await ui.find({ type: 'Box', key: 'usage-five_hour' })).toBeDefined()
  await ui.unmount()
})
