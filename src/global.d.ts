import type { Settings } from './features/settings/types'

declare global {
  interface Window {
    electronAPI: {
      platform: string
      readSettings: () => Promise<Partial<Settings>>
      writeSettings: (settings: Settings) => Promise<boolean>
    }
  }
}
