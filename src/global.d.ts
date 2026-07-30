import type { Settings } from './features/settings/types'

export interface LogEntry {
  iteration: number
  step: string
  message: string
  detail?: string
}

export type AgentProgressEvent = {
  iteration?: number
  maxReviewTimes?: number
  log?: LogEntry
} & (
  | { type: 'init' }
  | { type: 'prompt'; prompt: string }
  | { type: 'response'; response: string }
  | { type: 'evaluation'; quality: 'pass' | 'needs_improvement'; feedback: string }
  | { type: 'done'; finalOutput: string }
  | { type: 'error'; error: string }
)

declare global {
  interface Window {
    electronAPI: {
      platform: string
      readSettings: () => Promise<Partial<Settings>>
      writeSettings: (settings: Settings) => Promise<boolean>
      sendChatCompletion: (params: {
        baseUrl: string
        apiKey: string
        modelName: string
        messages: Array<{ role: string; content?: string | null }>
        max_tokens?: number
        temperature?: number
      }) => Promise<{ ok: boolean; status: number; data?: unknown; error?: string }>
      runAgent: (params: {
        agent: { url: string; apiKey: string; modelName: string }
        testApi: { url: string; apiKey: string; modelName: string }
        userExplanation: string
        responseType: string
        exampleOutput: string
        maxReviewTimes: number
      }) => Promise<{ success: boolean; finalOutput?: string; error?: string }>
      stopAgent: () => Promise<{ success: boolean }>
      sendTestRequest: (params: {
        prompt: string
        testApi: { url: string; apiKey: string; modelName: string }
        responseType: string
      }) => Promise<{ ok: boolean; data?: string; error?: string }>
      onAgentProgress: (callback: (data: AgentProgressEvent) => void) => () => void
    }
  }
}
