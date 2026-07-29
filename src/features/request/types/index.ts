export type ResponseType = 'string' | 'json'

export interface RequestState {
  prompt: string
  responseType: ResponseType
  jsonSchema: string
  responseLog: string
}
