import type { AiProvider } from '../../ai-providers/types'

export interface Settings {
  providers: AiProvider[]
  agentProviderId: string | null
  testApiProviderId: string | null
  theme: 'light' | 'dark'
}
