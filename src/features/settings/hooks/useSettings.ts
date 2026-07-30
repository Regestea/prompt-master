import { useState, useEffect, useCallback } from 'react'
import type { Settings } from '../types'
import type { AiProvider } from '../../ai-providers/types'

const defaultSettings: Settings = {
  providers: [],
  agentProviderId: null,
  testApiProviderId: null,
  theme: 'dark',
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(defaultSettings)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const data = await window.electronAPI.readSettings()
        setSettings({ ...defaultSettings, ...data })
      } catch {
        setSettings(defaultSettings)
      }
      setLoaded(true)
    }
    load()
  }, [])

  useEffect(() => {
    if (loaded) {
      window.electronAPI.writeSettings(settings)
    }
  }, [settings, loaded])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme)
  }, [settings.theme])

  const addProvider = useCallback((provider: Omit<AiProvider, 'id'>) => {
    const id = crypto.randomUUID()
    setSettings(prev => ({ ...prev, providers: [...prev.providers, { ...provider, id }] }))
  }, [])

  const removeProvider = useCallback((id: string) => {
    setSettings(prev => ({ ...prev, providers: prev.providers.filter(p => p.id !== id) }))
  }, [])

  const updateProvider = useCallback((id: string, provider: Omit<AiProvider, 'id'>) => {
    setSettings(prev => ({
      ...prev,
      providers: prev.providers.map(p => p.id === id ? { ...provider, id } : p),
    }))
  }, [])

  const setAgentProvider = useCallback((id: string | null) => {
    setSettings(prev => ({ ...prev, agentProviderId: id }))
  }, [])

  const setTestApiProvider = useCallback((id: string | null) => {
    setSettings(prev => ({ ...prev, testApiProviderId: id }))
  }, [])

  const toggleTheme = useCallback(() => {
    setSettings(prev => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }))
  }, [])

  return { settings, loaded, addProvider, updateProvider, removeProvider, setAgentProvider, setTestApiProvider, toggleTheme }
}
