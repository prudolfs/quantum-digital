import type { McpConnection } from '../../shared/mcp-connection'

export async function connectMcp(
  attendee?: { name: string; email: string },
  signal?: AbortSignal,
): Promise<McpConnection> {
  const response = await fetch('/api/mcp-connection', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(attendee ? { attendee } : {}),
    signal,
  })
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(
      body?.error || 'Connection setup is temporarily unavailable.',
    )
  }
  return response.json()
}
