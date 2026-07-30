import { create } from 'zustand'
import type { ResponseType, Evaluation } from '../../request/types'
import type { LogEntry } from '../../global'

interface AgentStore {
  userExplanation: string
  responseType: ResponseType
  exampleOutput: string
  prompt: string
  responseLog: string
  evaluation: Evaluation | null
  isGenerating: boolean
  iteration: number
  maxReviewTimes: number
  logs: LogEntry[]

  setUserExplanation: (text: string) => void
  setResponseType: (type: ResponseType) => void
  setExampleOutput: (output: string) => void
  setPrompt: (prompt: string) => void
  setResponseLog: (log: string) => void
  setEvaluation: (evaluation: Evaluation | null) => void
  setIsGenerating: (is: boolean) => void
  setIteration: (n: number) => void
  setMaxReviewTimes: (n: number) => void
  addLog: (entry: LogEntry) => void
  resetGeneration: () => void
}

export const useAppStore = create<AgentStore>((set) => ({
  userExplanation: '',
  responseType: 'string',
  exampleOutput: '',
  prompt: '',
  responseLog: '',
  evaluation: null,
  isGenerating: false,
  iteration: 0,
  maxReviewTimes: 5,
  logs: [],

  setUserExplanation: (text) => set({ userExplanation: text }),
  setResponseType: (type) => set({ responseType: type, exampleOutput: '', evaluation: null, logs: [] }),
  setExampleOutput: (output) => set({ exampleOutput: output }),
  setPrompt: (prompt) => set({ prompt }),
  setResponseLog: (log) => set({ responseLog: log }),
  setEvaluation: (evaluation) => set({ evaluation }),
  setIsGenerating: (is) => set({ isGenerating: is }),
  setIteration: (n) => set({ iteration: n }),
  setMaxReviewTimes: (n) => set({ maxReviewTimes: n }),
  addLog: (entry) => set((state) => ({ logs: [...state.logs, entry] })),
  resetGeneration: () => set({
    prompt: '',
    responseLog: '',
    evaluation: null,
    iteration: 0,
    logs: [],
  }),
}))
