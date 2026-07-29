import { JsonPreview } from './JsonPreview'
import styles from './Request.module.css'

interface Props {
  value: string
  responseType: 'string' | 'json'
}

export function ResponseLog({ value, responseType }: Props) {
  return (
    <div>
      <div className={styles.sectionLabel}>Response</div>
      {responseType === 'json' ? (
        <JsonPreview value={value} />
      ) : (
        <pre className={styles.responseOutput}>{value || 'No response yet'}</pre>
      )}
    </div>
  )
}
