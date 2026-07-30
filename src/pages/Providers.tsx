import { useSettings } from '../features/settings'
import { AiProviderSidebar } from '../features/ai-providers'
import styles from '../App.module.css'

export function ProvidersPage() {
  const { settings, addProvider, updateProvider, removeProvider } = useSettings()

  return (
    <div className={styles.page}>
      <h1>AI Providers</h1>
      <AiProviderSidebar
        providers={settings.providers}
        onAdd={addProvider}
        onUpdate={updateProvider}
        onRemove={removeProvider}
      />
    </div>
  )
}
