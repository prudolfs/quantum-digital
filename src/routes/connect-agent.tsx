import { createFileRoute, useHydrated } from '@tanstack/react-router'
import { Bot } from 'lucide-react'
import { useState } from 'react'
import { ActionIcon } from '@/components/action-icon'
import { McpConnectionForm } from '@/components/mcp-connection-form'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Field, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { pageHead } from '@/lib/seo'
import { loadMcpPilot } from '@/server/mcp-config'

export const Route = createFileRoute('/connect-agent')({
  loader: () => loadMcpPilot(),
  head: () =>
    pageHead(
      'Connect your agent | Quantum Digital',
      'Connect an MCP client to ask Quantum Digital about a project or check introductory call times.',
      '/connect-agent',
    ),
  component: ConnectAgentPage,
})

function ConnectAgentPage() {
  const { enabled, publicEnabled, bookingEnabled, endpoint } =
    Route.useLoaderData()
  const hydrated = useHydrated()
  const [copyStatus, setCopyStatus] = useState('')
  const [client, setClient] = useState('claude')
  const mcpConfig = JSON.stringify(
    {
      mcpServers: {
        'quantum-digital': {
          type: 'http',
          url: endpoint,
          headers: { Authorization: 'Bearer ${QUANTUM_DIGITAL_MCP_TOKEN}' },
        },
      },
    },
    null,
    2,
  )
  const examples = [
    {
      id: 'claude',
      title: 'Claude Code',
      instructions: (
        <>
          Set the variable before starting Claude Code and merge this entry into
          your project’s <code>.mcp.json</code>.
        </>
      ),
      code: mcpConfig,
      docs: 'https://code.claude.com/docs/en/mcp',
    },
    {
      id: 'codex',
      title: 'Codex CLI',
      instructions: (
        <>Run this command from the shell where you set the variable.</>
      ),
      code: [
        'codex mcp add quantum-digital \\',
        `  --url ${JSON.stringify(endpoint)} \\`,
        '  --bearer-token-env-var QUANTUM_DIGITAL_MCP_TOKEN',
      ].join('\n'),
      docs: 'https://learn.chatgpt.com/docs/extend/mcp?surface=cli',
    },
    {
      id: 'vscode',
      title: 'VS Code',
      instructions: (
        <>
          Start VS Code with the variable in its environment, then merge this
          entry into <code>~/.copilot/mcp-config.json</code> for your Copilot
          sessions.
        </>
      ),
      code: mcpConfig,
      docs: 'https://code.visualstudio.com/docs/agents/reference/mcp-configuration',
    },
  ]
  const example = examples.find(({ id }) => id === client) ?? examples[0]

  async function copyEndpoint() {
    try {
      await navigator.clipboard.writeText(endpoint)
      setCopyStatus('MCP URL copied.')
    } catch {
      setCopyStatus('Select and copy the URL above.')
    }
  }

  return (
    <article className="agent-setup">
      <header className="agent-setup__intro" data-page-reveal>
        <div>
          <h1 className="display-title">Connect your agent</h1>
          <p className="body-copy">
            Use your own AI assistant to ask about Quantum Digital’s work or
            check times for a 30-minute introductory call.
          </p>
        </div>
        <section className="agent-setup__server" aria-labelledby="agent-server">
          <h2 id="agent-server">MCP server address</h2>
          <div className="agent-setup__endpoint">
            <code>{endpoint}</code>
            <button
              className="agent-setup__icon-button"
              type="button"
              aria-label="Copy MCP URL"
              title="Copy MCP URL"
              disabled={!hydrated}
              onClick={() => void copyEndpoint()}
            >
              <ActionIcon icon={Bot} />
            </button>
          </div>
          <p role="status" className="agent-setup__copy-status">
            {copyStatus}
          </p>
        </section>
      </header>
      <section className="agent-setup__guide" aria-labelledby="agent-guide">
        <div className="agent-setup__guide-copy" data-page-reveal>
          <h2 id="agent-guide" className="section-title">
            Set up your client
          </h2>
          <ol className="agent-setup__steps">
            <li>
              {publicEnabled
                ? 'Create a connection to get an access token that lasts one hour.'
                : enabled
                  ? 'Use your existing temporary access token.'
                  : 'Agent connections are currently closed.'}
            </li>
            <li>
              Copy the server address and choose your client for a setup
              example. For other clients, choose Streamable HTTP and use your
              access token for bearer authentication.
            </li>
            <li>
              Once connected, ask your assistant to tell you about Quantum
              Digital’s work or find a time for an introductory call.
            </li>
            {publicEnabled && bookingEnabled && (
              <li>
                If you enabled booking, ask your agent to book one call. Check
                your email to RSVP once the calendar invite arrives.
              </li>
            )}
          </ol>
        </div>
        <div
          className="agent-setup__client flex flex-col gap-6"
          data-page-reveal
        >
          {publicEnabled && (
            <McpConnectionForm
              bookingEnabled={bookingEnabled}
              hydrated={hydrated}
            />
          )}
          <Field>
            <FieldLabel htmlFor="agent-client">MCP client</FieldLabel>
            <Select
              items={examples.map(({ id, title }) => ({
                value: id,
                label: title,
              }))}
              value={client}
              onValueChange={(value) => setClient(value ?? 'claude')}
              disabled={!hydrated}
            >
              <SelectTrigger id="agent-client">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {examples.map(({ id, title }) => (
                    <SelectItem key={id} value={id}>
                      {title}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Card
            className="agent-setup__examples"
            role="region"
            aria-labelledby="agent-example"
          >
            <CardHeader className="px-4 sm:px-6">
              <h3
                id="agent-example"
                className="section-title"
                aria-live="polite"
              >
                {example.title} setup example
              </h3>
              <p className="text-sm text-muted-foreground wrap-anywhere">
                Set <code>QUANTUM_DIGITAL_MCP_TOKEN</code> in your environment
                using your access token.
              </p>
            </CardHeader>
            <CardContent className="agent-setup__example px-4 sm:px-6">
              <p>{example.instructions}</p>
              <pre tabIndex={0} aria-label={`${example.title} configuration`}>
                <code>{example.code}</code>
              </pre>
              <a href={example.docs} className="agent-setup__booking">
                {example.title} MCP documentation
              </a>
            </CardContent>
          </Card>
        </div>
      </section>
    </article>
  )
}
