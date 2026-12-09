import { z } from 'zod'
import {
  mcpAvailabilitySchema,
  mcpQuestionSchema,
  type McpConnection,
} from '../../shared/mcp-connection'
import { connectMcp } from './mcp-connection'

type ModelContext = {
  registerTool(
    tool: {
      name: string
      description: string
      inputSchema: object
      annotations: { readOnlyHint: true; untrustedContentHint: true }
      execute(
        input: unknown,
        options?: { signal: AbortSignal },
      ): Promise<string>
    },
    options: { signal: AbortSignal },
  ): Promise<void> | void
}

export function registerChatTools() {
  const context = (document as Document & { modelContext?: ModelContext })
    .modelContext
  if (typeof context?.registerTool !== 'function') return
  const controller = new AbortController()
  let connection: McpConnection | undefined
  let pending: Promise<McpConnection> | undefined

  async function getConnection() {
    if (connection && connection.expiresAt > Date.now()) return connection
    pending ??= connectMcp(undefined, controller.signal).finally(() => {
      pending = undefined
    })
    connection = await pending
    return connection
  }

  const tools = [
    {
      name: 'ask_quantum',
      description: 'Ask about Quantum Digital’s published work or services.',
      schema: mcpQuestionSchema,
    },
    {
      name: 'find_call_times',
      description:
        'Look up available 30-minute introductory call times in a date range.',
      schema: mcpAvailabilitySchema,
    },
  ]
  void Promise.allSettled(
    tools.map(async ({ name, description, schema }) => {
      await context.registerTool(
        {
          name,
          description,
          inputSchema: z.toJSONSchema(schema),
          annotations: { readOnlyHint: true, untrustedContentHint: true },
          async execute(input, options) {
            const args = schema.parse(input)
            const signal = options?.signal
              ? AbortSignal.any([options.signal, controller.signal])
              : controller.signal
            signal.throwIfAborted()
            const { token } = await getConnection()
            const response = await fetch('/mcp', {
              method: 'POST',
              headers: {
                Accept: 'application/json, text/event-stream',
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                jsonrpc: '2.0',
                id: 1,
                method: 'tools/call',
                params: { name, arguments: args },
              }),
              signal,
            })
            if (!response.ok)
              throw new Error('This tool is temporarily unavailable.')
            const body = await response.text()
            const json = response.headers
              .get('Content-Type')
              ?.includes('text/event-stream')
              ? body
                  .split(/\r?\n/)
                  .find((line) => line.startsWith('data: '))
                  ?.slice(6)
              : body
            const result = json ? JSON.parse(json).result : undefined
            const message = result?.content?.find(
              (item: { type: string }) => item.type === 'text',
            )?.text
            if (!message || result.isError)
              throw new Error(
                message || 'This tool is temporarily unavailable.',
              )
            return message
          },
        },
        { signal: controller.signal },
      )
    }),
  )
  return () => controller.abort()
}
