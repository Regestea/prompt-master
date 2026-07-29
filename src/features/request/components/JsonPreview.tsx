import { useMemo } from 'react'
import { highlightJson } from '../utils'
import styles from './Request.module.css'

interface Props {
  value: string
}

export function JsonPreview({ value }: Props) {
  const highlighted = useMemo(() => highlightJson(value), [value])

  if (!highlighted) {
    return <pre className={styles.responseOutput}>{value || 'No response yet'}</pre>
  }

  return (
    <div className={`${styles.jsonPreview} ${styles.responsePreview}`} dangerouslySetInnerHTML={{ __html: `<pre class="${styles.previewInner}">${highlighted}</pre>` }} />
  )
}
