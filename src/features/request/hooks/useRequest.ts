import { useState, useCallback } from 'react'
import type { ResponseType, RequestState } from '../types'

const defaultState: RequestState = {
  prompt: '',
  responseType: 'string',
  jsonSchema: '',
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

  const setJsonSchema = useCallback((jsonSchema: string) => {
    setState(prev => ({ ...prev, jsonSchema }))
  }, [])

  const setResponseLog = useCallback((responseLog: string) => {
    setState(prev => ({ ...prev, responseLog }))
  }, [])

  const clearResponse = useCallback(() => {
    setState(prev => ({ ...prev, responseLog: '' }))
  }, [])

  return { state, setPrompt, setResponseType, setJsonSchema, setResponseLog, clearResponse }
}
