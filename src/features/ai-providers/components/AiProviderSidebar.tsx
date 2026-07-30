import { useState } from 'react'
import type { AiProvider, ProviderType } from '../types'
import styles from './AiProviderSidebar.module.css'

interface Props {
  providers: AiProvider[]
  onAdd: (provider: Omit<AiProvider, 'id'>) => void
  onUpdate: (id: string, provider: Omit<AiProvider, 'id'>) => void
  onRemove: (id: string) => void
}

const emptyForm = { type: 'api' as ProviderType, displayName: '', url: '', apiKey: '', modelName: '' }

export function AiProviderSidebar({ providers, onAdd, onUpdate, onRemove }: Props) {
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)

  const editingProvider = editingId ? providers.find(p => p.id === editingId) : null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.displayName.trim() || !form.url.trim() || !form.apiKey.trim() || !form.modelName.trim()) return
    if (editingId) {
      onUpdate(editingId, { ...form, displayName: form.displayName.trim() })
    } else {
      onAdd({ ...form, displayName: form.displayName.trim() })
    }
    setForm(emptyForm)
    setEditingId(null)
  }

  const handleEdit = (p: AiProvider) => {
    setForm({ type: p.type, displayName: p.displayName, url: p.url, apiKey: p.apiKey, modelName: p.modelName })
    setEditingId(p.id)
  }

  const handleCancel = () => {
    setForm(emptyForm)
    setEditingId(null)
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
        <div className={styles.formActions}>
          <button type="submit">{editingId ? 'Update' : 'Add'} Provider</button>
          {editingId && (
            <button type="button" className={styles.cancelBtn} onClick={handleCancel}>Cancel</button>
          )}
        </div>
      </form>

      <div className={styles.list}>
        {providers.length === 0 && (
          <p className={styles.empty}>No providers configured yet.</p>
        )}
        {providers.map(p => (
          <div key={p.id} className={`${styles.card} ${editingId === p.id ? styles.cardEditing : ''}`}>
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
              <button className={styles.editBtn} onClick={() => handleEdit(p)} title="Edit">✎</button>
              <button className={styles.removeBtn} onClick={() => onRemove(p.id)} title="Remove">×</button>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
