export type ProviderType = 'agent' | 'api'

export interface AiProvider {
  id: string
  type: ProviderType
  displayName: string
  url: string
  apiKey: string
  modelName: string
}
