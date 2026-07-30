import { useMemo } from 'react'
import { formatJson, highlightJson } from '../utils'
import styles from './Request.module.css'

interface Props {
  value: string
  onChange: (value: string) => void
}

export function JsonViewer({ value, onChange }: Props) {
  const highlighted = useMemo(() => highlightJson(value), [value])

  const handleFormat = () => {
    onChange(formatJson(value))
  }

  return (
    <div className={styles.jsonViewer}>
      <div className={styles.jsonToolbar}>
        <span className={styles.jsonLabel}>Example Output</span>
        <button className={styles.formatBtn} onClick={handleFormat} type="button">Format</button>
      </div>
      <textarea
        className={styles.jsonInput}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Paste your JSON schema here..."
        spellCheck={false}
      />
      {highlighted && (
        <>
          <div className={styles.jsonLabel}>Preview</div>
          <div className={styles.jsonPreview} dangerouslySetInnerHTML={{ __html: `<pre class="${styles.previewInner}">${highlighted}</pre>` }} />
        </>
      )}
    </div>
  )
}
