// synthetiq/fixture-agent-route.ts — a loopback stand-in for the tool-calling
// route (`/ai/v1/agent`).
//
// DEVELOPMENT AND TESTS ONLY. The real route is server source under review and
// is not deployed. This imitates its contract so the proxy and the engine's
// provider can be built and tested: no model runs, and nothing is charged
// (every receipt here debits 0).
//
// Contract kept:
//   GET  /ai/v1/agent/models            [{id, toolCalling, contextBytes, maxOutputTokens, maximumDebitNanoUSD}]
//   POST /ai/v1/agent/chat/completions  stream:true required; OpenAI chunks with
//        delta.tool_calls; the final usage frame carries
//        synthetiq: {receiptId, debitNanoUSD, status}
//   X-Client-Request-Id is required and must be unique per call (a repeat is a replay)
//   unknown body fields (stop, logprobs, response_format, ...) get 422

import { plain, securityFollowUp, securityHost, securityReport, securitySteps } from './fixture-security-check'
import { randomUUID } from 'node:crypto'
import type http from 'node:http'

export const AGENT_PREFIX = '/synthetiq-ai-live/ai/v1/agent'

const ACCEPTED_FIELDS = new Set([
  'model',
  'messages',
  'tools',
  'tool_choice',
  'parallel_tool_calls',
  'temperature',
  'top_p',
  'max_tokens',
  'max_completion_tokens',
  'stream',
  'stream_options'
])

export const FIXTURE_AGENT_MODELS = [
  {
    id: 'preview-fast-abliterated',
    toolCalling: true,
    contextBytes: 400_000,
    maxOutputTokens: 4096,
    maximumDebitNanoUSD: 120_000_000
  },
  {
    id: 'preview-model-reason',
    toolCalling: false,
    contextBytes: 200_000,
    maxOutputTokens: 4096,
    maximumDebitNanoUSD: 60_000_000
  }
]

export interface AgentRouteRequest {
  method: string
  path: string
  body: any
  accountId: string | null
  request: http.IncomingMessage
  response: http.ServerResponse
}

export interface FixtureAgentRoute {
  handle(request: AgentRouteRequest): Promise<void>
  /** Test hook: headers of every accepted completion call, oldest first. */
  calls(): Record<string, string>[]
}

export function createFixtureAgentRoute(options: { chunkDelayMs?: number } = {}): FixtureAgentRoute {
  const seenRequestIds = new Set<string>()
  const calls: Record<string, string>[] = []
  const wait = () => new Promise(resolve => setTimeout(resolve, options.chunkDelayMs ?? 0))

  const json = (response: http.ServerResponse, status: number, value: unknown) => {
    response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    response.end(JSON.stringify(value))
  }

  const handle: FixtureAgentRoute['handle'] = async ({ method, path, body, accountId, request, response }) => {
    if (!accountId) {
      return json(response, 401, { safeCode: 'session_expired' })
    }

    const route = path.slice(AGENT_PREFIX.length)

    if (method === 'GET' && route === '/models') {
      // The live service's shape (BACKEND_AGENT_ROUTE_20261115): an OpenAI-style list.
      return json(response, 200, {
        object: 'list',
        data: FIXTURE_AGENT_MODELS.map(item => ({ object: 'model', owned_by: 'synthetiq', fixture: true, ...item }))
      })
    }

    if (method !== 'POST' || route !== '/chat/completions') {
      return json(response, 404, { safeCode: 'not_found' })
    }

    const requestId = String(request.headers['x-client-request-id'] || '')

    if (!/^[A-Za-z0-9_-]{16,128}$/.test(requestId)) {
      return json(response, 400, { safeCode: 'client_request_id_required' })
    }

    if (seenRequestIds.has(requestId)) {
      return json(response, 409, { safeCode: 'request_replayed' })
    }

    seenRequestIds.add(requestId)

    if (!body || typeof body !== 'object' || Object.keys(body).some(field => !ACCEPTED_FIELDS.has(field))) {
      return json(response, 422, { safeCode: 'invalid_request' })
    }

    if (body.stream !== true) {
      return json(response, 422, { safeCode: 'stream_required' })
    }

    const model = FIXTURE_AGENT_MODELS.find(item => item.id === body.model)

    if (!model || !model.toolCalling) {
      return json(response, 400, { safeCode: 'model_unavailable' })
    }

    calls.push(
      Object.fromEntries(
        Object.entries(request.headers)
          .filter(([name]) => name.startsWith('x-'))
          .map(([name, value]) => [name, String(value)])
      )
    )

    const messages: { role?: string; content?: unknown }[] = Array.isArray(body.messages) ? body.messages : []

    // As strict as the live route: an unknown key on a message or a tool, or
    // content that is not a string or text parts, is refused. This is what
    // shows that the proxy's reshaping (agent-proxy.ts shapeForRoute) is enough.
    const MESSAGE_KEYS = new Set(['role', 'content', 'tool_calls', 'tool_call_id', 'reasoning_content', 'name'])
    const TOOL_KEYS = new Set(['name', 'description', 'parameters', 'strict'])

    const textOnly = (content: unknown) =>
      typeof content === 'string' ||
      (Array.isArray(content) && content.every(part => part?.type === 'text' && typeof part.text === 'string'))

    const strictOk =
      messages.every(
        message =>
          ['system', 'user', 'assistant', 'tool'].includes(String(message.role)) &&
          Object.keys(message).every(key => MESSAGE_KEYS.has(key)) &&
          textOnly(message.content)
      ) &&
      (Array.isArray(body.tools) ? body.tools : []).every(
        (tool: { type?: unknown; function?: Record<string, unknown> }) =>
          tool?.type === 'function' &&
          Object.keys(tool).every(key => key === 'type' || key === 'function') &&
          Object.keys(tool.function ?? {}).every(key => TOOL_KEYS.has(key))
      ) &&
      !(body.max_tokens !== undefined && body.max_completion_tokens !== undefined && body.max_tokens !== body.max_completion_tokens)

    if (!strictOk) {
      return json(response, 422, { safeCode: 'unsupported_field' })
    }
    const last = messages.at(-1)
    const offered: string[] = Array.isArray(body.tools)
      ? body.tools.map((item: { function?: { name?: unknown } }) => String(item?.function?.name ?? ''))
      : []

    // Scripted coding rounds, so a real engine can be driven end to end with
    // no model. Each is chosen by a word in the user's message, and each step
    // waits for the previous tool result:
    //   notes.txt    read a file, rewrite it, list the folder
    //   BLUE-HERON   find a file by name, search for a phrase, read, edit, run git status
    //   delete-me    one command the engine treats as risky (for the approval prompt)
    const lastUser = messages.map(item => item.role).lastIndexOf('user')
    const sinceUser = lastUser < 0 ? [] : messages.slice(lastUser + 1)
    const toolMessages = sinceUser.filter(item => item.role === 'tool')
    const toolResults = toolMessages.length
    const userText = lastUser < 0 ? '' : JSON.stringify(messages[lastUser].content ?? '')

    type Step = { name: string; args: Record<string, unknown> }

    const rounds: { when: RegExp; steps: Step[]; done: string }[] = [
      {
        when: /BLUE-HERON/,
        steps: [
          { name: 'search_files', args: { pattern: '*settings*', target: 'files' } },
          { name: 'search_files', args: { pattern: 'BLUE-HERON', target: 'content' } },
          { name: 'read_file', args: { path: 'docs/guide/notes.md' } },
          {
            name: 'patch',
            args: { path: 'docs/guide/notes.md', old_string: 'status: draft', new_string: 'status: checked' }
          },
          { name: 'write_file', args: { path: 'docs/guide/created by code.md', content: 'made by the scripted round' + String.fromCharCode(10) } },
          { name: 'terminal', args: { command: 'ls docs/guide && git status --short' } }
        ],
        done: 'Done: found the settings file, found the phrase, read the notes, edited them, created a file and ran two commands.'
      },
      {
        // Opening a page for the user: the same command a model is told to use.
        when: /example\.com/,
        steps: [{ name: 'terminal', args: { command: 'start https://example.com' } }],
        done: 'The open command came back with:'
      },
      {
        when: /delete-me/,
        steps: [{ name: 'terminal', args: { command: 'rm -rf delete-me' } }],
        done: 'The delete command came back with:'
      },
      {
        when: /notes\.txt/i,
        steps: [
          { name: 'read_file', args: { path: 'notes.txt' } },
          {
            name: 'write_file',
            args: {
              path: 'notes.txt',
              content: ['first line', 'checked by Synthetiq (test fixture)', ''].join(String.fromCharCode(10))
            }
          },
          { name: 'terminal', args: { command: 'ls -la' } }
        ],
        done: 'Done: I read notes.txt, added a line and listed the folder.'
      }
    ]

    // The Security section's brief (see fixture-security-check.ts): fixed read-only commands,
    // then a report written from what they returned. Later questions in that chat are answered
    // from a short table. Both say they are an automated demo check, not the AI model.
    const userTexts = messages.filter(item => item.role === 'user').map(item => plain(item.content))
    const securitySite = securityHost(userTexts.at(-1) ?? '')
    const securityChat = securitySite ?? userTexts.map(securityHost).find(Boolean) ?? null

    if (securitySite) {
      rounds.unshift({ when: /Security check for /, steps: securitySteps(securitySite), done: '' })
    }

    const round = rounds.find(item => item.when.test(userText) && item.steps.every(step => offered.includes(step.name)))
    const script: Step[] = round?.steps ?? []
    // What the last tool said, so the reply shows whether a command ran or was refused.
    const lastTool = String(toolMessages.at(-1)?.content ?? '').replace(/\s+/g, ' ').slice(0, 220)

    const scripted = script[toolResults]
    const tool = scripted ? scripted.name : script.length || securityChat ? undefined : offered[0] || undefined
    const id = `chatcmpl-fixture-${randomUUID()}`
    const created = Math.floor(Date.now() / 1000)

    const frame = (value: Record<string, unknown>) =>
      response.write(`data: ${JSON.stringify({ id, object: 'chat.completion.chunk', created, model: model.id, ...value })}\n\n`)

    response.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' })
    frame({ choices: [{ index: 0, delta: { role: 'assistant' }, finish_reason: null }] })

    // A tool is asked for once: when one is offered and the last message is the
    // user's. After the tool result comes back, the fixture answers in text.
    const callsTool = scripted ? true : Boolean(tool) && last?.role === 'user'

    if (callsTool) {
      const callId = `call_fixture_${randomUUID().replaceAll('-', '').slice(0, 16)}`

      await wait()
      frame({
        choices: [
          {
            index: 0,
            delta: { tool_calls: [{ index: 0, id: callId, type: 'function', function: { name: tool, arguments: '' } }] },
            finish_reason: null
          }
        ]
      })
      await wait()
      frame({
        choices: [
          {
            index: 0,
            delta: { tool_calls: [{ index: 0, function: { arguments: JSON.stringify(scripted?.args ?? {}) } }] },
            finish_reason: null
          }
        ]
      })
    } else {
      const text =
        securitySite && round
          ? securityReport(securitySite, toolMessages.map(item => plain(item.content)))
          : securitySite
            ? `${securityFollowUp(securitySite, '')}\n\nThe terminal tool was not offered, so the checks could not run.`
            : securityChat && last?.role === 'user'
              ? securityFollowUp(securityChat, userTexts.at(-1) ?? '')
        : round
          ? `${round.done} ${round.steps.length === 1 ? lastTool : ''} (Test fixture reply, not a model.)`
          : last?.role === 'tool'
            ? 'The tool ran. This is a fixture reply, not a model.'
          : 'This is a fixture reply from the agent route stand-in, not a model.'

      for (let at = 0; at < text.length; at += 12) {
        await wait()
        frame({ choices: [{ index: 0, delta: { content: text.slice(at, at + 12) }, finish_reason: null }] })
      }
    }

    frame({ choices: [{ index: 0, delta: {}, finish_reason: callsTool ? 'tool_calls' : 'stop' }] })
    frame({
      choices: [],
      usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
      synthetiq: { receiptId: `rcpt_fixture_${randomUUID()}`, debitNanoUSD: 0, status: 'settled' }
    })
    response.write('data: [DONE]\n\n')
    response.end()
  }

  return { handle, calls: () => [...calls] }
}
