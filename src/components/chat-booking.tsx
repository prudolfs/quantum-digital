import { revalidateLogic, useSelector } from '@tanstack/react-form'
import { useId, useState } from 'react'
import { captureAnalytics } from '@/lib/analytics'
import {
  bookingDetailsSchema,
  bookingReceiptSchema,
  type BookingOffer,
  type BookingReceipt,
} from '../../shared/booking'
import { useChatForm } from './chat-form-fields'
import { Button } from './ui/button'
import {
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from './ui/field'

function formatTime(start: string, timeZone: string, withDate = false) {
  return new Intl.DateTimeFormat(undefined, {
    timeZone,
    ...(withDate
      ? {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          timeZoneName: 'short',
        }
      : {}),
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(start))
}

function formatDay(date: string) {
  return new Intl.DateTimeFormat(undefined, {
    timeZone: 'UTC',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date(`${date}T00:00:00Z`))
}

export function ChatBooking({
  offerId,
  offer,
  restoredReceipt,
  active,
  busy,
  token,
  verified,
  onConsumeToken,
}: {
  offerId: string
  offer: BookingOffer
  restoredReceipt?: BookingReceipt
  active: boolean
  busy: boolean
  token: string
  verified: boolean
  onConsumeToken: () => void
}) {
  const startErrorId = useId()
  const [receipt, setReceipt] = useState(restoredReceipt)
  const [error, setError] = useState('')
  const booking = useChatForm({
    defaultValues: { start: '', name: '', email: '' },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: bookingDetailsSchema },
    onSubmit: async ({ value }) => {
      if (offer.status !== 'available' || !active || busy || !verified) return
      captureAnalytics('chat_booking_attempted')
      setError('')
      try {
        const response = await fetch('/api/chat-booking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...value,
            offerId,
            eventTypeId: offer.eventTypeId,
            turnstileToken: token,
          }),
        })
        const result = await response.json()
        const parsed = bookingReceiptSchema.safeParse(result)
        if (response.ok && parsed.success) {
          setReceipt(parsed.data)
          if (parsed.data.status === 'accepted')
            captureAnalytics('chat_booking_confirmed')
          if (parsed.data.status === 'pending')
            captureAnalytics('chat_booking_pending')
        } else
          setError(
            typeof result?.error === 'string'
              ? result.error
              : 'Check your email for a booking update before trying again.',
          )
      } catch {
        setError('Check your email for a booking update before trying again.')
      } finally {
        onConsumeToken()
      }
    },
  })
  const isSubmitting = useSelector(booking.store, (state) => state.isSubmitting)
  const selectedStart = useSelector(
    booking.store,
    (state) => state.values.start,
  )

  if (receipt) {
    const message = {
      accepted: 'Meeting booked. Check your email for the invite.',
      pending: 'Booking requested. Watch your email for confirmation.',
      unknown: 'Check your email for a booking update before trying again.',
    }[receipt.status]
    return (
      <section
        className="chat-contact-card"
        aria-label="Meeting booking"
        role="status"
      >
        <p>{message}</p>
        <p className="chat-note">
          {offer.status === 'available' &&
            `${offer.durationMinutes ?? 30} minutes · `}
          {formatTime(receipt.start, receipt.timeZone, true)}
        </p>
      </section>
    )
  }
  if (offer.status === 'unavailable')
    return (
      <p className="chat-note">
        Meeting availability is temporarily unavailable.
      </p>
    )
  if (offer.status === 'outside_window')
    return <p className="chat-note">Choose a date within the next two weeks.</p>
  if (offer.status === 'unsupported_duration')
    return <p className="chat-note">Choose an available call length.</p>
  const date = formatDay(offer.date)
  if (offer.status === 'empty') {
    if (offer.closedDay) {
      const reason =
        offer.closedDay === 'weekend'
          ? 'a weekend'
          : 'a public holiday in Latvia'
      return (
        <p className="chat-note">
          {date} falls on {reason} and has no available meetings. What other day
          would work for you?
        </p>
      )
    }
    const times = offer.time ? `slots at ${offer.time}` : 'matching times'
    return (
      <p className="chat-note">
        {offer.through && offer.through !== offer.date
          ? `No ${times} from ${date} through ${formatDay(offer.through)}`
          : `No ${times} on ${date}`}{' '}
        ({offer.timeZone}). What other day would work for you?
      </p>
    )
  }
  return (
    <section className="chat-contact-card" aria-label="Book a meeting">
      <h2 className="section-title">Book an introductory call</h2>
      <p className="chat-note">
        {offer.durationMinutes ?? 30} minutes · {date} · {offer.timeZone}
      </p>
      {active ? (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            if (!booking.state.isSubmitting) void booking.handleSubmit()
          }}
        >
          <FieldSet disabled={busy || isSubmitting}>
            <booking.Field name="start">
              {(field) => {
                const errors = field.state.meta.errors
                const invalid = errors.length > 0
                return (
                  <FieldSet
                    aria-describedby={invalid ? startErrorId : undefined}
                  >
                    <FieldLegend>Choose a time</FieldLegend>
                    <div className="chat-booking-times">
                      {offer.starts.map((start) => (
                        <FieldLabel key={start}>
                          <input
                            type="radio"
                            name={field.name}
                            value={start}
                            required
                            aria-invalid={invalid || undefined}
                            checked={field.state.value === start}
                            onBlur={field.handleBlur}
                            onChange={() => {
                              field.handleChange(start)
                              setError('')
                            }}
                          />
                          {formatTime(start, offer.timeZone)}
                        </FieldLabel>
                      ))}
                    </div>
                    {invalid && (
                      <FieldError id={startErrorId} errors={errors} />
                    )}
                  </FieldSet>
                )
              }}
            </booking.Field>
            {selectedStart && (
              <>
                <FieldGroup className="gap-4">
                  <p className="chat-note">
                    Enter your name and email for the invitation.
                  </p>
                  <FieldGroup className="chat-contact-optional">
                    <booking.AppField name="name">
                      {(field) => (
                        <field.TextField
                          label="Name"
                          autoComplete="name"
                          required
                        />
                      )}
                    </booking.AppField>
                    <booking.AppField name="email">
                      {(field) => (
                        <field.TextField
                          label="Email"
                          type="email"
                          autoComplete="email"
                          required
                        />
                      )}
                    </booking.AppField>
                  </FieldGroup>
                </FieldGroup>
                {error && (
                  <p className="feedback-error" role="alert">
                    {error}
                  </p>
                )}
                <Button type="submit" disabled={!verified}>
                  {isSubmitting ? 'Booking…' : 'Confirm booking'}
                </Button>
              </>
            )}
          </FieldSet>
        </form>
      ) : (
        <p className="chat-note">Use the latest availability in this chat.</p>
      )}
    </section>
  )
}
