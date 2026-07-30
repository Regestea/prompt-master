export type ResponseType = 'string' | 'json'

export interface ExampleOutput {
  type: ResponseType
  value: string
}

export interface RequestState {
  prompt: string
  responseType: ResponseType
  exampleOutput: string
  responseLog: string
}

export interface Evaluation {
  quality: 'pass' | 'needs_improvement'
  feedback: string
}
