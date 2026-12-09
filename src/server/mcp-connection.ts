import { env } from 'cloudflare:workers'
import {
  mcpConnectionLimits,
  mcpConnectionSchema,
  mcpTokenPattern,
  type McpConnection,
} from '../../shared/mcp-connection'
import { assertSameOrigin, hash, intakeRequest, readJson } from './intake'

const headers = { 'Cache-Control': 'no-store' }

function failure(
  error: string,
  status: number,
  extra?: Record<string, string>,
) {
  return Response.json({ error }, { status, headers: { ...headers, ...extra } })
}

export async function handleMcpConnection(request: Request) {
  if (env.MCP_PUBLIC_ENABLED !== 'true')
    return failure('Public connections are unavailable.', 404)
  try {
    assertSameOrigin(request)
  } catch {
    return failure('Forbidden origin.', 403)
  }
  try {
    if (request.method === 'DELETE') {
      const token = request.headers.get('Authorization')?.slice(7)
      if (
        !token ||
        !mcpTokenPattern.test(token) ||
        !request.headers.get('Authorization')?.startsWith('Bearer ')
      )
        return failure('A valid connection token is required.', 401)
      await intakeRequest({
        operation: 'mcp-disconnect',
        tokenHash: await hash(token),
      })
      return new Response(null, { status: 204, headers })
    }
    const input = mcpConnectionSchema.safeParse(
      await readJson(request, 2048).catch(() => undefined),
    )
    if (!input.success)
      return failure('Enter a valid name and email address.', 400)
    if (input.data.attendee && env.MCP_BOOKING_ENABLED !== 'true')
      return failure('Agent booking is currently unavailable.', 403)

    const secret = env.INTAKE_BRIDGE_SECRET
    if (!secret || secret.length < 32)
      return failure('Connection setup is temporarily unavailable.', 503)
    const token =
      'qdmcp_' +
      Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) =>
        byte.toString(16).padStart(2, '0'),
      ).join('')
    const { expiresAt } = await intakeRequest<Pick<McpConnection, 'expiresAt'>>(
      {
        operation: 'mcp-connect',
        tokenHash: await hash(token),
        ipHash: await hash(
          `${secret}:${request.headers.get('CF-Connecting-IP') ?? 'local'}`,
        ),
        ...input.data,
      },
    )
    return Response.json({ token, expiresAt } satisfies McpConnection, {
      status: 201,
      headers,
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'MCP_CONNECTION_LIMIT')
      return failure('Too many connections. Try again later.', 429, {
        'Retry-After': String(mcpConnectionLimits.lifetime / 1000),
      })
    return failure('Connection setup is temporarily unavailable.', 503)
  }
}
