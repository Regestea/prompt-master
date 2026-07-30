import { useState, useCallback } from 'react'
import type { ResponseType, RequestState } from '../types'

const defaultState: RequestState = {
  prompt: '',
  responseType: 'string',
  exampleOutput: '',
  responseLog: '',
}

export function useRequest() {
  const [state, setState] = useState<RequestState>(defaultState)

  const setPrompt = useCallback((prompt: string) => {
    setState(prev => ({ ...prev, prompt }))
  }, [])

  const setResponseType = useCallback((responseType: ResponseType) => {
    setState(prev => ({ ...prev, responseType }))
  }, [])

  const setExampleOutput = useCallback((exampleOutput: string) => {
    setState(prev => ({ ...prev, exampleOutput }))
  }, [])

  const setResponseLog = useCallback((responseLog: string) => {
    setState(prev => ({ ...prev, responseLog }))
  }, [])

  const clearResponse = useCallback(() => {
    setState(prev => ({ ...prev, responseLog: '' }))
  }, [])

  return { state, setPrompt, setResponseType, setExampleOutput, setResponseLog, clearResponse }
}
