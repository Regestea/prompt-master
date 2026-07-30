import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import OpenAI from 'openai'
import { Agent, run, tool, OpenAIChatCompletionsModel } from '@openai/agents'
import { z } from 'zod'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

let mainWindow: BrowserWindow | null

const settingsPath = path.join(app.getPath('userData'), 'settings.json')

function readSettingsFile(): Record<string, unknown> {
  try {
    if (fs.existsSync(settingsPath)) {
      return JSON.parse(fs.readFileSync(settingsPath, 'utf-8'))
    }
  } catch { /* ignore */ }
  return {}
}

function writeSettingsFile(settings: Record<string, unknown>) {
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2), 'utf-8')
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (!app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173')
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

interface ChatCompletionRequest {
  baseUrl: string
  apiKey: string
  modelName: string
  messages: OpenAI.Chat.ChatCompletionMessageParam[]
  max_tokens?: number
  temperature?: number
}

interface RunAgentRequest {
  agent: { url: string; apiKey: string; modelName: string }
  testApi: { url: string; apiKey: string; modelName: string }
  userExplanation: string
  responseType: string
  exampleOutput: string
  maxReviewTimes: number
}

let currentAgentAbort: AbortController | null = null

function cleanResponse(text: string): string {
  const trimmed = text.trim()
  if (trimmed.startsWith('```json')) {
    let cleaned = trimmed.slice(7).trimStart()
    if (cleaned.endsWith('```')) cleaned = cleaned.slice(0, -3).trimEnd()
    return cleaned
  }
  if (trimmed.startsWith('```')) {
    let cleaned = trimmed.slice(3).trimStart()
    if (cleaned.endsWith('```')) cleaned = cleaned.slice(0, -3).trimEnd()
    return cleaned
  }
  return trimmed
}

function sendProgress(data: Record<string, unknown>, iteration?: number, maxReviewTimes?: number) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('agent-progress', { ...data, iteration, maxReviewTimes })
  }
}

app.whenReady().then(() => {
  ipcMain.handle('read-settings', () => readSettingsFile())
  ipcMain.handle('write-settings', (_event, settings) => {
    writeSettingsFile(settings)
    return true
  })

  ipcMain.handle('chat-completion', async (_event, params: ChatCompletionRequest) => {
    const { baseUrl, apiKey, modelName, messages, max_tokens, temperature } = params
    try {
      const client = new OpenAI({ baseURL: baseUrl, apiKey })
      const response = await client.chat.completions.create({ model: modelName, messages, max_tokens, temperature })
      return { ok: true, status: 200, data: JSON.parse(JSON.stringify(response)) }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      return { ok: false, status: 400, error: message }
    }
  })

  ipcMain.handle('run-agent', async (_event, params: RunAgentRequest) => {
    const { agent: agentCfg, testApi: testCfg, userExplanation, responseType, exampleOutput, maxReviewTimes } = params

    const abort = new AbortController()
    currentAgentAbort = abort

    let currentPrompt = ''
    let promptCallCount = 0
    sendProgress({
      type: 'init',
      log: { iteration: 0, step: 'start', message: 'Agent session started' },
    }, 0, maxReviewTimes)

    const client = new OpenAI({
      baseURL: agentCfg.url.replace(/\/+$/, '') + '/',
      apiKey: agentCfg.apiKey,
    })
    const testClient = new OpenAI({
      baseURL: testCfg.url.replace(/\/+$/, '') + '/',
      apiKey: testCfg.apiKey,
    })

    const agentTools = [
      tool({
        name: 'set_prompt',
        description: 'Write or update the prompt in the prompt textarea. This prompt will be sent to the test API. Call this to create your initial prompt or refine it.',
        parameters: z.object({
          prompt: z.string().describe('The prompt text to write to the prompt textarea'),
        }),
        execute: async ({ prompt }: { prompt: string }) => {
          currentPrompt = prompt
          promptCallCount++
          sendProgress({
            type: 'prompt',
            prompt,
            log: { iteration: promptCallCount, step: 'set_prompt', message: 'Review ' + promptCallCount + ': Agent set prompt', detail: prompt },
          }, promptCallCount, maxReviewTimes)
          return JSON.stringify({ success: true, prompt })
        },
      }),
      tool({
        name: 'call_test_api',
        description: 'Send the current prompt to the test API provider and get the response. Call this after setting the prompt to see what the test API returns.',
        parameters: z.object({
          _ignored: z.string().optional().describe('placeholder'),
        }),
        execute: async () => {
          if (!currentPrompt) {
            return JSON.stringify({ error: 'No prompt set. Call set_prompt first.' })
          }
          try {
            const response = await testClient.chat.completions.create({
              model: testCfg.modelName,
              messages: [{ role: 'user', content: currentPrompt } as const],
              max_tokens: 4096,
              temperature: 0.7,
            })
            const raw = response.choices?.[0]?.message?.content ?? ''
            const cleaned = cleanResponse(raw)

            if (responseType === 'json') {
              try {
                JSON.parse(cleaned)
              } catch {
                sendProgress({
                  type: 'response',
                  response: raw,
                  log: { iteration: promptCallCount, step: 'call_test_api', message: 'Review ' + promptCallCount + ': Invalid JSON response', detail: raw.length > 200 ? raw.slice(0, 200) + '...' : raw },
                }, promptCallCount, maxReviewTimes)
                return JSON.stringify({
                  error: 'The test API returned invalid JSON. Strip any markdown code fences (```json). Fix the prompt to instruct the model to return ONLY valid JSON with no extra formatting. Raw response (first 500 chars): ' + raw.slice(0, 500),
                })
              }
            }

            sendProgress({
              type: 'response',
              response: cleaned,
              log: { iteration: promptCallCount, step: 'call_test_api', message: 'Review ' + promptCallCount + ': Test API responded', detail: cleaned.length > 200 ? cleaned.slice(0, 200) + '...' : cleaned },
            }, promptCallCount, maxReviewTimes)
            return JSON.stringify({ success: true, response: cleaned })
          } catch (err) {
            return JSON.stringify({ error: `Test API call failed: ${err instanceof Error ? err.message : String(err)}` })
          }
        },
      }),
      tool({
        name: 'evaluate_and_finalize',
        description: 'Evaluate the test API response quality. CRITICAL: If quality is "needs_improvement", the workflow will continue and you MUST call set_prompt again with improvements. Only use "pass" when the response perfectly meets the requirements.',
        parameters: z.object({
          quality: z.enum(['pass', 'needs_improvement']).describe('"pass" if response perfectly meets requirements and you are done. "needs_improvement" if prompt needs refinement.'),
          feedback: z.string().describe('Detailed feedback explaining what is good or what needs to change in the prompt'),
        }),
        execute: async ({ quality, feedback }: { quality: 'pass' | 'needs_improvement'; feedback: string }) => {
          sendProgress({
            type: 'evaluation',
            quality,
            feedback,
            log: { iteration: promptCallCount, step: 'evaluate_and_finalize', message: 'Review ' + promptCallCount + ': Evaluation - ' + quality, detail: feedback },
          }, promptCallCount, maxReviewTimes)
          return JSON.stringify({ success: true, quality, feedback })
        },
      }),
    ]

    const jsonGuidance = responseType === 'json'
      ? `\n- The prompt MUST instruct the model to return ONLY valid JSON — no markdown code fences, no \`\`\`json wrappers, no extra text before or after
- For each field in the JSON response, include a short description or comment explaining what it does (e.g. "name": "The product name", "price": "Price in USD")
- Before calling evaluate_and_finalize, verify the JSON is valid — if call_test_api returns invalid JSON, fix the prompt and retry`
      : ''

    const systemInstruction = `You are an AI prompt engineer working in an iterative loop. You MUST follow this EXACT cycle:

=== THE CYCLE ===
1. Call set_prompt to write your prompt
2. Call call_test_api to send the prompt and get a response
3. Call evaluate_and_finalize to assess the response quality
4. If quality was "needs_improvement": GO BACK TO STEP 1 — call set_prompt again with improvements
5. If quality was "pass": STOP — you are done

=== RULES ===
- NEVER output text directly. Always use the available tools.
- After evaluate_and_finalize returns "needs_improvement", you MUST call set_prompt again with a refined prompt.
- Keep iterating until the response is perfect.
- Do not give up — refine the prompt each time based on the feedback.
- When evaluating responses, be strict about quality — look for correctness, completeness, and formatting.${jsonGuidance}

USER'S REQUEST: ${userExplanation}
RESPONSE TYPE: ${responseType}
EXAMPLE OUTPUT: ${exampleOutput || '(none provided)'}
TARGET ITERATIONS: ${maxReviewTimes}`

    const model = new OpenAIChatCompletionsModel(client, agentCfg.modelName)
    const agent = new Agent({
      name: 'PromptEngineer',
      instructions: systemInstruction,
      tools: agentTools,
      model,
      modelSettings: { temperature: 0.7 },
    })

    try {
      const result = await run(agent, `Start the prompt engineering cycle for: ${userExplanation}`, {
        maxTurns: maxReviewTimes * 3 + 2,
        signal: abort.signal,
      })
      currentAgentAbort = null
      sendProgress({
        type: 'done',
        finalOutput: result.finalOutput ?? '',
        log: { iteration: promptCallCount, step: 'done', message: 'Agent finished' },
      }, promptCallCount, maxReviewTimes)
      return { success: true, finalOutput: result.finalOutput ?? '' }
    } catch (err) {
      currentAgentAbort = null
      if (abort.signal.aborted) {
        sendProgress({
          type: 'done',
          finalOutput: '',
          log: { iteration: promptCallCount, step: 'stopped', message: 'Agent stopped by user' },
        }, promptCallCount, maxReviewTimes)
        return { success: true, finalOutput: '' }
      }
      const message = err instanceof Error ? err.message : String(err)
      sendProgress({
        type: 'error',
        error: message,
        log: { iteration: promptCallCount, step: 'error', message: 'Error: ' + message },
      }, promptCallCount, maxReviewTimes)
      return { success: false, error: message }
    }
  })

  ipcMain.handle('stop-agent', () => {
    currentAgentAbort?.abort()
    currentAgentAbort = null
    return { success: true }
  })

  ipcMain.handle('send-test-request', async (_event, params: {
    prompt: string
    testApi: { url: string; apiKey: string; modelName: string }
    responseType: string
  }) => {
    const { prompt, testApi: testCfg, responseType } = params
    try {
      const client = new OpenAI({
        baseURL: testCfg.url.replace(/\/+$/, '') + '/',
        apiKey: testCfg.apiKey,
      })
      const response = await client.chat.completions.create({
        model: testCfg.modelName,
        messages: [{ role: 'user', content: prompt } as const],
        max_tokens: 4096,
        temperature: 0.7,
      })
      let text = response.choices?.[0]?.message?.content ?? ''
      text = cleanResponse(text)
      if (responseType === 'json') {
        try {
          JSON.parse(text)
        } catch {
          return { ok: false, error: 'Response is not valid JSON. Raw response:\n\n' + text.slice(0, 2000) }
        }
      }
      return { ok: true, data: text }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      return { ok: false, error: message }
    }
  })

  createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    mainWindow = null
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})
