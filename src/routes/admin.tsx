import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { z } from 'zod'
import { authClient } from '@/lib/auth-client'
import { loadAdmin, setupOwner } from '@/server/admin'
import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { inboxFiltersSchema } from '../../shared/inquiry-admin'
import { BrandLink } from '@/components/brand-link'
import { AdminAccess } from '@/components/admin-access'
import { AdminInbox } from '@/components/admin-inbox'
import { Toaster } from '@/components/ui/toast'
import { Alert, AlertDescription } from '@/components/ui/alert'

export const Route = createFileRoute('/admin')({
  validateSearch: inboxFiltersSchema.extend({
    token: z.string().min(1).max(256).optional().catch(undefined),
    error: z.literal('INVALID_TOKEN').optional().catch(undefined),
  }),
  loaderDeps: ({ search }) => ({
    archived: search.archived,
    from: search.from,
    to: search.to,
  }),
  loader: ({ deps }) => loadAdmin({ data: deps }),
  head: () => ({
    meta: [
      { title: 'Admin | Quantum Digital' },
      { name: 'robots', content: 'noindex, nofollow' },
      { name: 'referrer', content: 'no-referrer' },
    ],
  }),
  component: AdminPage,
})

function AdminPage() {
  const data = Route.useLoaderData()
  const search = Route.useSearch()
  const router = useRouter()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const showAccess = !data.signedIn || Boolean(search.token || search.error)
  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    let created = false
    try {
      const email = String(form.get('email'))
      const password = String(form.get('password'))
      if (!data.signedIn && data.setupAvailable) {
        await setupOwner({
          data: {
            email,
            password,
            confirmPassword: String(form.get('confirmPassword')),
            setupKey: String(form.get('setupKey')),
          },
        })
        created = true
      }
      const result = await authClient.signIn.email({ email, password })
      if (result.error) throw new Error('Sign-in failed')
      await router.invalidate({ sync: true })
    } catch {
      if (created) {
        setError(
          'Your account was created. Sign in with the email and password you just chose.',
        )
        await router.invalidate({ sync: true })
      } else
        setError(
          !data.signedIn && data.setupAvailable
            ? 'Setup failed. Check the configured email, setup key, and matching passwords (at least 12 characters).'
            : 'Sign-in failed. Please check your details or try again later.',
        )
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    setBusy(true)
    setError('')
    try {
      const result = await authClient.signOut()
      if (result.error) throw new Error('Sign-out failed')
      await router.invalidate({ sync: true })
    } catch {
      setError('Sign-out failed. Please retry.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={showAccess ? 'admin-app admin-app--access' : 'admin-app'}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="admin-header">
        <BrandLink />
        {!showAccess && data.signedIn && (
          <div className="admin-account">
            <span>{data.ownerEmail}</span>
            <Button
              variant="outline"
              size="icon"
              aria-label="Sign out"
              title="Sign out"
              disabled={busy}
              onClick={() => void signOut()}
            >
              <LogOut aria-hidden="true" />
            </Button>
          </div>
        )}
      </header>
      <main id="main-content" tabIndex={-1} className="admin-page">
        {showAccess ? (
          <AdminAccess
            setupAvailable={data.setupAvailable}
            unavailable={data.unavailable}
            busy={busy}
            error={error}
            token={search.token}
            invalidToken={search.error === 'INVALID_TOKEN'}
            onSignIn={signIn}
          />
        ) : data.signedIn ? (
          <>
            <h1 className="sr-only">Inquiries</h1>
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <AdminInbox
              key={`${search.archived ?? false}:${search.from ?? ''}:${search.to ?? ''}`}
              page={data.inquiries}
              filters={search}
            />
          </>
        ) : null}
      </main>
      <Toaster />
    </div>
  )
}
