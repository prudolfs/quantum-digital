import { revalidateLogic, useSelector } from '@tanstack/react-form'
import { useState } from 'react'
import type { z } from 'zod'
import { contactFormSchema, preparedInquirySchema } from '../../shared/chat'
import { inquirySchema } from '../../shared/inquiry'
import { useChatForm } from './chat-form-fields'
import { InquiryReview } from './inquiry-review'
import { Button } from './ui/button'
import { FieldGroup, FieldSet } from './ui/field'
import { captureAnalyticsOnce } from '@/lib/analytics'

export type ContactDraft = z.infer<typeof preparedInquirySchema> & {
  receipt?: 'saved' | 'expired'
}
export function ChatContactForm({
  form,
  restoredDraft,
  active,
  busy,
  token,
  verified,
  onConsumeToken,
}: {
  form: z.infer<typeof contactFormSchema>
  restoredDraft?: ContactDraft
  active: boolean
  busy: boolean
  token: string
  verified: boolean
  onConsumeToken: () => void
}) {
  const [draft, setDraft] = useState<ContactDraft | undefined>(restoredDraft)
  const [error, setError] = useState('')
  const defaultValues: z.input<typeof inquirySchema> = {
    name: '',
    email: '',
    summary: '',
    timing: '',
    budget: '',
    ...form.details,
    ...restoredDraft?.details,
  }
  const contact = useChatForm({
    defaultValues,
    validationLogic: revalidateLogic({ mode: 'blur' }),
    validators: { onDynamic: inquirySchema },
    onSubmit: async ({ value }) => {
      if (busy || !active || !verified) return
      setError('')
      try {
        const response = await fetch('/api/inquiry-drafts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contactFormId: form.formId,
            details: value,
            turnstileToken: token,
          }),
        })
        const result = await response.json()
        const parsed = preparedInquirySchema.safeParse(result)
        if (!response.ok || !parsed.success)
          throw new Error(
            typeof result?.error === 'string'
              ? result.error
              : 'The draft could not be prepared. Please retry.',
          )
        setDraft(parsed.data)
        captureAnalyticsOnce(
          'inquiry_reviewed',
          parsed.data.draftId,
          'contact_form',
        )
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : 'Please retry.')
      } finally {
        onConsumeToken()
      }
    },
  })
  const isSubmitting = useSelector(contact.store, (state) => state.isSubmitting)
  if (draft)
    return (
      <InquiryReview
        draft={draft}
        receipt={draft.receipt}
        analyticsSource="contact_form"
        active={active}
        busy={busy}
        onEdit={() => setDraft(undefined)}
      />
    )
  return (
    <section className="chat-contact-card" aria-label="Contact Rudolfs">
      <h2 className="section-title">Contact Rudolfs</h2>
      <p className="chat-note">
        Share a few details and Rudolfs can follow up by email. You’ll review
        your inquiry before sending it.
      </p>
      <form
        className="chat-inquiry-form"
        noValidate
        onSubmit={async (event) => {
          event.preventDefault()
          if (contact.state.isSubmitting) return
          // A blur error can block the first review before submit validation.
          if (!contact.state.isValid) await contact.validate('submit')
          await contact.handleSubmit()
        }}
      >
        <FieldSet disabled={!active || busy || isSubmitting}>
          <FieldGroup className="gap-4">
            <contact.AppField name="name">
              {(field) => (
                <field.TextField
                  label="Name"
                  autoComplete="name"
                  required
                  showRequiredMark
                />
              )}
            </contact.AppField>
            <contact.AppField name="email">
              {(field) => (
                <field.TextField
                  label="Email"
                  type="email"
                  autoComplete="email"
                  required
                  showRequiredMark
                />
              )}
            </contact.AppField>
            <contact.AppField name="summary">
              {(field) => (
                <field.TextField
                  label="What would you like to discuss?"
                  rows={3}
                  required
                  showRequiredMark
                />
              )}
            </contact.AppField>
            <FieldGroup className="chat-contact-optional">
              <contact.AppField name="timing">
                {(field) => <field.TextField label="Timing" />}
              </contact.AppField>
              <contact.AppField name="budget">
                {(field) => <field.TextField label="Budget" />}
              </contact.AppField>
            </FieldGroup>
          </FieldGroup>
          {error && (
            <p className="feedback-error" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" disabled={!verified}>
            {isSubmitting ? 'Preparing…' : 'Review inquiry'}
          </Button>
        </FieldSet>
      </form>
      {!active && (
        <p className="chat-note">
          Continue with the latest contact form below.
        </p>
      )}
    </section>
  )
}
