import { JsonPreview } from './JsonPreview'
import type { Evaluation } from '../types'
import styles from './Request.module.css'

interface Props {
  value: string
  responseType: 'string' | 'json'
  evaluation: Evaluation | null
  iteration: number
  maxReviewTimes: number
  isGenerating: boolean
}

export function ResponseLog({ value, responseType, evaluation, iteration, maxReviewTimes, isGenerating }: Props) {
  return (
    <div>
      <div className={styles.sectionLabel}>Response</div>
      {responseType === 'json' ? (
        <JsonPreview value={value} />
      ) : (
        <pre className={styles.responseOutput}>{value || 'No response yet'}</pre>
      )}

      {evaluation && (
        <div className={`${styles.evaluation} ${evaluation.quality === 'pass' ? styles.evalPass : styles.evalFail}`}>
          <div className={styles.evalHeader}>
            <span className={styles.evalBadge}>
              {evaluation.quality === 'pass' ? 'PASS' : 'NEEDS IMPROVEMENT'}
            </span>
            {isGenerating && (
              <span className={styles.evalIteration}>Review {iteration}/{maxReviewTimes}</span>
            )}
          </div>
          <p className={styles.evalFeedback}>{evaluation.feedback}</p>
        </div>
      )}
    </div>
  )
}
