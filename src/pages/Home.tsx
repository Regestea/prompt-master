import { useCallback, useEffect, useRef, useState } from 'react'
import { useSettings } from '../features/settings'
import { JsonViewer, ResponseLog } from '../features/request'
import { useAppStore } from '../features/ai-agents'
import styles from './Home.module.css'

export function Home() {
  const { settings, setAgentProvider, setTestApiProvider } = useSettings()

  const userExplanation = useAppStore(s => s.userExplanation)
  const responseType = useAppStore(s => s.responseType)
  const exampleOutput = useAppStore(s => s.exampleOutput)
  const prompt = useAppStore(s => s.prompt)
  const responseLog = useAppStore(s => s.responseLog)
  const evaluation = useAppStore(s => s.evaluation)
  const isGenerating = useAppStore(s => s.isGenerating)
  const iteration = useAppStore(s => s.iteration)
  const maxReviewTimes = useAppStore(s => s.maxReviewTimes)

  const setUserExplanation = useAppStore(s => s.setUserExplanation)
  const setResponseType = useAppStore(s => s.setResponseType)
  const setExampleOutput = useAppStore(s => s.setExampleOutput)
  const setPrompt = useAppStore(s => s.setPrompt)
  const setMaxReviewTimes = useAppStore(s => s.setMaxReviewTimes)
  const resetGeneration = useAppStore(s => s.resetGeneration)
  const setIteration = useAppStore(s => s.setIteration)
  const setIsGenerating = useAppStore(s => s.setIsGenerating)
  const setResponseLog = useAppStore(s => s.setResponseLog)
  const setEvaluation = useAppStore(s => s.setEvaluation)
  const addLog = useAppStore(s => s.addLog)
  const logs = useAppStore(s => s.logs)

  const [error, setError] = useState<string | null>(null)
  const cleanupRef = useRef<(() => void) | null>(null)
  const logEndRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  useEffect(() => {
    const unsub = window.electronAPI.onAgentProgress((data) => {
      if (data.iteration !== undefined) {
        setIteration(data.iteration)
      }
      if (data.log) {
        addLog(data.log)
      }
      switch (data.type) {
        case 'prompt':
          setPrompt(data.prompt)
          break
        case 'response':
          setResponseLog(data.response)
          break
        case 'evaluation':
          setEvaluation({ quality: data.quality, feedback: data.feedback })
          break
        case 'done':
          setIsGenerating(false)
          break
        case 'error':
          setError(data.error)
          setIsGenerating(false)
          break
      }
    })
    cleanupRef.current = unsub
    return () => unsub()
  }, [setPrompt, setResponseLog, setEvaluation, setIsGenerating, setIteration, addLog])

  const handleGenerate = useCallback(async () => {
    setError(null)

    const agentProvider = settings.providers.find(p => p.id === settings.agentProviderId)
    const testApiProvider = settings.providers.find(p => p.id === settings.testApiProviderId)

    if (!agentProvider) {
      setError('Please select an Agent Provider')
      return
    }
    if (!testApiProvider) {
      setError('Please select a Test API Provider')
      return
    }
    if (!userExplanation.trim()) {
      setError('Please describe what you want')
      return
    }

    resetGeneration()
    setIsGenerating(true)

    const result = await window.electronAPI.runAgent({
      agent: { url: agentProvider.url, apiKey: agentProvider.apiKey, modelName: agentProvider.modelName },
      testApi: { url: testApiProvider.url, apiKey: testApiProvider.apiKey, modelName: testApiProvider.modelName },
      userExplanation,
      responseType,
      exampleOutput,
      maxReviewTimes,
    })

    if (!result.success) {
      setError(result.error || 'Agent run failed')
    }
  }, [settings, userExplanation, responseType, exampleOutput, maxReviewTimes, resetGeneration, setIsGenerating])

  const handleStop = useCallback(() => {
    window.electronAPI.stopAgent()
    setIsGenerating(false)
  }, [setIsGenerating])

  const handleSendRequest = async () => {
    const st = settings
    const testApiProvider = st.providers.find(p => p.id === st.testApiProviderId)
    if (!testApiProvider) {
      setError('Please select a Test API Provider')
      return
    }
    const txt = useAppStore.getState().prompt
    if (!txt.trim()) return

    setError(null)
    setResponseLog('')
    setEvaluation(null)

    try {
      const result = await window.electronAPI.sendTestRequest({
        prompt: txt,
        testApi: { url: testApiProvider.url, apiKey: testApiProvider.apiKey, modelName: testApiProvider.modelName },
        responseType: useAppStore.getState().responseType,
      })

      if (result.ok && result.data !== undefined) {
        setResponseLog(result.data)
      } else {
        setError(result.error || 'Request failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div className={styles.connectionRow}>
          <span className={styles.providerLabel}>Agent Provider</span>
          <select
            className={styles.providerSelect}
            value={settings.agentProviderId ?? ''}
            onChange={e => setAgentProvider(e.target.value || null)}
            disabled={isGenerating}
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
            disabled={isGenerating}
          >
            <option value="">-- Select --</option>
            {settings.providers.map(p => (
              <option key={p.id} value={p.id}>{p.displayName}</option>
            ))}
          </select>

          <span className={styles.providerLabel}>Max Reviews</span>
          <input
            type="number"
            className={styles.maxReviewInput}
            value={maxReviewTimes}
            onChange={e => setMaxReviewTimes(Math.max(1, parseInt(e.target.value) || 1))}
            min={1}
            max={50}
            disabled={isGenerating}
          />

          <span className={styles.responseTypeLabel}>Response:</span>
          <select
            className={styles.responseTypeSelect}
            value={responseType}
            onChange={e => setResponseType(e.target.value as 'string' | 'json')}
            disabled={isGenerating}
          >
            <option value="string">String</option>
            <option value="json">JSON</option>
          </select>

          <button
            className={`${styles.actionBtn} ${isGenerating ? styles.stopBtn : styles.generateBtn}`}
            onClick={isGenerating ? handleStop : handleGenerate}
          >
            {isGenerating ? 'Stop' : 'Generate'}
          </button>
        </div>
      </div>

      {error && (
        <div className={styles.errorBar}>
          <span>{error}</span>
          <button className={styles.errorDismiss} onClick={() => setError(null)}>x</button>
        </div>
      )}

      <div className={styles.workspace}>
        <div className={styles.requestPanel}>
          <div className={styles.sectionHeader}>
            Request
            {isGenerating && <span className={styles.iterationBadge}>Review {iteration}/{maxReviewTimes}</span>}
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>What do you want?</label>
            <textarea
              className={styles.textInput}
              value={userExplanation}
              onChange={e => setUserExplanation(e.target.value)}
              placeholder="Describe what you want the AI to do..."
              rows={3}
              disabled={isGenerating}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>
              {responseType === 'json' ? 'Example Output (JSON)' : 'Example Output'}
            </label>
            {responseType === 'json' ? (
              <JsonViewer value={exampleOutput} onChange={setExampleOutput} />
            ) : (
              <textarea
                className={styles.textInput}
                value={exampleOutput}
                onChange={e => setExampleOutput(e.target.value)}
                placeholder="Describe or show an example of the expected output..."
                rows={3}
                disabled={isGenerating}
              />
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Prompt</label>
            <textarea
              className={styles.promptBox}
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder={isGenerating ? 'Agent is generating prompt...' : 'Generated prompt will appear here, you can edit it...'}
              rows={6}
            />
            {!isGenerating && (
              <button className={styles.sendRequestBtn} onClick={handleSendRequest} type="button">
                Send Request
              </button>
            )}
          </div>
        </div>

        <div className={styles.logPanel}>
          <div className={styles.sectionHeader}>Steps</div>
          <div className={styles.logList}>
            {logs.length === 0 && !isGenerating && (
              <div className={styles.logEmpty}>No steps yet. Click Generate to start.</div>
            )}
            {logs.length === 0 && isGenerating && (
              <div className={styles.logEmpty}>Waiting for agent steps...</div>
            )}
            {logs.map((entry, i) => (
              <div key={i} className={`${styles.logEntry} ${styles['log_' + entry.step] || ''}`}>
                <span className={styles.logStep}>{entry.step.replace(/_/g, ' ')}</span>
                <span className={styles.logMsg}>{entry.message}</span>
              </div>
            ))}
            <div ref={logEndRef} />
          </div>
        </div>

        <div className={styles.responsePanel}>
          <div className={styles.sectionHeader}>Response</div>
          <ResponseLog
            value={responseLog}
            responseType={responseType}
            evaluation={evaluation}
            iteration={iteration}
            maxReviewTimes={maxReviewTimes}
            isGenerating={isGenerating}
          />
        </div>
      </div>
    </div>
  )
}
