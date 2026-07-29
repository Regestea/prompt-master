import { useSettings } from '../features/settings'
import { useRequest, JsonViewer, ResponseLog } from '../features/request'
import styles from './Home.module.css'

export function Home() {
  const { settings, setAgentProvider, setTestApiProvider } = useSettings()
  const { state, setPrompt, setResponseType, setJsonSchema } = useRequest()

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div className={styles.connectionRow}>
          <span className={styles.providerLabel}>Agent Provider</span>
          <select
            className={styles.providerSelect}
            value={settings.agentProviderId ?? ''}
            onChange={e => setAgentProvider(e.target.value || null)}
          >
            <option value="">-- Select --</option>
            {settings.providers.map(p => (
              <option key={p.id} value={p.id}>{p.displayName}</option>
            ))}
          </select>

          <span className={styles.providerLabel}>Test API Provider</span>
          <select
            className={styles.providerSelect}
            value={settings.testApiProviderId ?? ''}
            onChange={e => setTestApiProvider(e.target.value || null)}
          >
            <option value="">-- Select --</option>
            {settings.providers.map(p => (
              <option key={p.id} value={p.id}>{p.displayName}</option>
            ))}
          </select>

          <span className={styles.responseTypeLabel}>Response:</span>
          <select
            className={styles.responseTypeSelect}
            value={state.responseType}
            onChange={e => setResponseType(e.target.value as 'string' | 'json')}
          >
            <option value="string">String</option>
            <option value="json">JSON</option>
          </select>
        </div>
      </div>

      <div className={styles.workspace}>
        <div className={styles.requestPanel}>
          <div className={styles.sectionHeader}>Request</div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>What do you want?</label>
            <textarea
              className={styles.textInput}
              value={state.prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder="Describe what you want the AI to do..."
              rows={3}
            />
          </div>

          {state.responseType === 'json' && (
            <div className={styles.field}>
              <label className={styles.fieldLabel}>JSON Schema</label>
              <JsonViewer value={state.jsonSchema} onChange={setJsonSchema} />
            </div>
          )}

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Prompt</label>
            <textarea
              className={styles.promptBox}
              value={state.prompt}
              readOnly
              placeholder="Your prompt will appear here..."
              rows={4}
            />
          </div>
        </div>

        <div className={styles.responsePanel}>
          <div className={styles.sectionHeader}>Response</div>
          <ResponseLog value={state.responseLog} responseType={state.responseType} />
        </div>
      </div>
    </div>
  )
}
