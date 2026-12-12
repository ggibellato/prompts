export type StepStatus = 'pending' | 'in_progress' | 'completed'

export type Step = { content: string; status: StepStatus }

export type RunningCall = {
  id: string
  tool: string
  label: string
  details: string[]
  startedAt: number
  isAgent: boolean
  parentId?: string
  skill?: string
}

export type SkillRef = { id: string; name: string }

export type FinishedCall = {
  id: string
  tool: string
  label: string
  details: string[]
  ms: number
  hasFailed: boolean
  isAgent: boolean
  isBackground?: boolean
  parentId?: string
  skill?: string
}

export type BackgroundTask = {
  id: string
  toolUseId: string
  kind: string
  label: string
  startedAt: number
}

export type TurnCount = { calls: number; failures: number }

export type ContextSegment = {
  name: string
  tokens: number
  color: string
  kind: 'used' | 'buffer' | 'free'
}

export type ContextFill = {
  tokens?: number
  window: number
  percent?: number
  segments?: ContextSegment[]
  segmentWindow?: number
}

export type PlanLimit = {
  kind: string
  percentUsed: number
  resetsAt?: string
}

export type RemoteControlState = 'on' | 'off' | 'connecting' | 'unavailable' | 'unknown'

export type RemoteControl = {
  state: RemoteControlState
  isChanging: boolean
  error?: string
}

declare module 'claude-code' {
  interface PluginState {
    'session-progress': {
      plan: Shaped<Step[]>
      running: Shaped<RunningCall[]>
      recent: Shaped<FinishedCall[]>
      expanded: Shaped<string[]>
      turnCount: Shaped<TurnCount>
      context: Shaped<ContextFill>
      background: Shaped<BackgroundTask[]>
      skill: Shaped<SkillRef | null>
      flippedGroups: Shaped<string[]>
      remoteControl: Shaped<RemoteControl>
      planUsage: Shaped<PlanLimit[]>
      now: number
    }
  }
}
