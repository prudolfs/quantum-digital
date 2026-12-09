import { revalidateLogic } from '@tanstack/react-form'
import { KeyRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  mcpAttendeeSchema,
  type McpConnection,
} from '../../shared/mcp-connection'
import { connectMcp } from '@/lib/mcp-connection'
import { ActionIcon } from '@/components/action-icon'
import { useChatForm } from '@/components/chat-form-fields'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'

export function McpConnectionForm({
  bookingEnabled,
  hydrated,
}: {
  bookingEnabled: boolean
  hydrated: boolean
}) {
  const [book, setBook] = useState(false)
  const [connection, setConnection] = useState<McpConnection>()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const delegate = bookingEnabled && book
  const booking = useChatForm({
    defaultValues: { name: '', email: '' },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: mcpAttendeeSchema },
    onSubmit: async ({ value, formApi }) => {
      if (await create(value)) formApi.reset()
    },
  })

  useEffect(() => {
    if (!connection) return
    const timeout = window.setTimeout(
      () => {
        setConnection(undefined)
        setMessage(
          'The connection expired. Create a new connection to continue.',
        )
      },
      Math.max(0, connection.expiresAt - Date.now()),
    )
    return () => window.clearTimeout(timeout)
  }, [connection])

  async function create(attendee?: { name: string; email: string }) {
    if (busy) return
    setBusy(true)
    setMessage('Creating connection…')
    try {
      setConnection(await connectMcp(attendee))
      setMessage('Connection ready.')
      return true
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Connection setup failed.',
      )
    } finally {
      setBusy(false)
    }
  }

  async function disconnect(token: string) {
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch('/api/mcp-connection', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!response.ok) throw new Error()
      setConnection(undefined)
      setMessage('Connection disconnected.')
    } catch {
      setMessage('Could not disconnect. Try again.')
    } finally {
      setBusy(false)
    }
  }

  async function copyCredential(token: string, authorization = false) {
    try {
      await navigator.clipboard.writeText(
        authorization ? `Bearer ${token}` : token,
      )
      setMessage(
        authorization ? 'Authorization value copied.' : 'Access token copied.',
      )
    } catch {
      setMessage(
        authorization
          ? 'Copy the access token manually. Put Bearer and one space before the token.'
          : 'Select and copy the access token.',
      )
    }
  }

  return (
    <Card className="agent-setup__connection">
      <CardHeader className="px-4 sm:px-6">
        <CardTitle>Create a connection</CardTitle>
      </CardHeader>
      <CardContent className="px-4 sm:px-6">
        {connection ? (
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="agent-token">Access token</FieldLabel>
              <Input
                id="agent-token"
                value={connection.token}
                readOnly
                autoComplete="off"
                spellCheck={false}
              />
              <FieldDescription>
                Paste the token into your client’s bearer token field. For a
                custom <code>Authorization</code> header, copy the authorization
                value below. Keep the token private. It expires at{' '}
                {new Date(connection.expiresAt).toLocaleTimeString([], {
                  hour: 'numeric',
                  minute: '2-digit',
                })}
                .
              </FieldDescription>
            </Field>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={() => void copyCredential(connection.token)}
              >
                Copy access token
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => void copyCredential(connection.token, true)}
              >
                Copy authorization value
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => void disconnect(connection.token)}
              >
                Disconnect
              </Button>
            </div>
          </FieldGroup>
        ) : (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              if (delegate) {
                if (!booking.state.isSubmitting) void booking.handleSubmit()
              } else {
                void create()
              }
            }}
          >
            <FieldGroup className="gap-4">
              {bookingEnabled && (
                <Field orientation="horizontal">
                  <Checkbox
                    id="agent-book"
                    checked={delegate}
                    onCheckedChange={(checked) => {
                      setBook(checked)
                      if (!checked) booking.reset()
                    }}
                    disabled={!hydrated || busy}
                  />
                  <FieldLabel htmlFor="agent-book">
                    Let my agent book one intro call
                  </FieldLabel>
                </Field>
              )}
              {delegate && (
                <>
                  <booking.AppField name="name">
                    {(field) => (
                      <field.TextField
                        label="Attendee name"
                        autoComplete="name"
                        required
                        maxLength={120}
                      />
                    )}
                  </booking.AppField>
                  <booking.AppField name="email">
                    {(field) => (
                      <field.TextField
                        label="Attendee email"
                        type="email"
                        autoComplete="email"
                        required
                        maxLength={254}
                        describedBy="agent-invite-note"
                      />
                    )}
                  </booking.AppField>
                </>
              )}
              {delegate ? (
                <div className="flex items-center justify-between gap-4">
                  <FieldDescription
                    id="agent-invite-note"
                    className="nth-last-2:mt-0"
                  >
                    Cal.com sends the calendar invite to this address after your
                    agent books.
                  </FieldDescription>
                  <button
                    type="submit"
                    className="agent-setup__icon-button shrink-0"
                    aria-label="Get access token"
                    title="Get access token"
                    disabled={!hydrated || busy}
                  >
                    <ActionIcon icon={KeyRound} />
                  </button>
                </div>
              ) : (
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  className="self-end"
                  disabled={!hydrated || busy}
                >
                  Get access token
                </Button>
              )}
            </FieldGroup>
          </form>
        )}
        {message && (
          <p className="mt-4 text-sm text-muted-foreground" role="status">
            {message}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
