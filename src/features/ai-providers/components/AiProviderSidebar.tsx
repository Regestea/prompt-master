import { useState } from 'react'
import type { AiProvider, ProviderType } from '../types'
import styles from './AiProviderSidebar.module.css'

interface Props {
  providers: AiProvider[]
  onAdd: (provider: Omit<AiProvider, 'id'>) => void
  onRemove: (id: string) => void
}

const emptyForm = { type: 'api' as ProviderType, displayName: '', url: '', apiKey: '', modelName: '' }

export function AiProviderSidebar({ providers, onAdd, onRemove }: Props) {
  const [form, setForm] = useState(emptyForm)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.displayName.trim() || !form.url.trim() || !form.apiKey.trim() || !form.modelName.trim()) return
    onAdd({ ...form, displayName: form.displayName.trim() })
    setForm(emptyForm)
  }

  return (
    <>
      <form onSubmit={handleSubmit} className={styles.form}>
        <select
          value={form.type}
          onChange={e => setForm(f => ({ ...f, type: e.target.value as ProviderType }))}
        >
          <option value="api">API Provider</option>
          <option value="agent">Agent Provider</option>
        </select>
        <input
          placeholder="Display name"
          value={form.displayName}
          onChange={e => setForm(f => ({ ...f, displayName: e.target.value }))}
        />
        <input
          placeholder="URL (e.g. https://api.openai.com/v1)"
          value={form.url}
          onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
        />
        <input
          type="password"
          placeholder="API key"
          value={form.apiKey}
          onChange={e => setForm(f => ({ ...f, apiKey: e.target.value }))}
        />
        <input
          placeholder="Model name (e.g. gpt-4o)"
          value={form.modelName}
          onChange={e => setForm(f => ({ ...f, modelName: e.target.value }))}
        />
        <button type="submit">Add Provider</button>
      </form>

      <div className={styles.list}>
        {providers.length === 0 && (
          <p className={styles.empty}>No providers configured yet.</p>
        )}
        {providers.map(p => (
          <div key={p.id} className={styles.card}>
            <div className={styles.info}>
              <strong>{p.displayName}</strong>
              <span className={styles.meta}>
                <span className={`${styles.badge} ${p.type === 'agent' ? styles.badgeAgent : styles.badgeApi}`}>
                  {p.type === 'agent' ? 'Agent' : 'API'}
                </span>
                {p.modelName}
              </span>
            </div>
            <div className={styles.actions}>
              <button
                className={styles.removeBtn}
                onClick={() => onRemove(p.id)}
                title="Remove"
              >×</button>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
