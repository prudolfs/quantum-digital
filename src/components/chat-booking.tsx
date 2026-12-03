import { useId, useRef, useState, type FormEvent } from 'react'
import {
  bookingReceiptSchema,
  type BookingOffer,
  type BookingReceipt,
} from '../../shared/booking'
import { Button } from './ui/button'
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from './ui/field'
import { Input } from './ui/input'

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
  const id = useId()
  const [receipt, setReceipt] = useState(restoredReceipt)
  const [selectedStart, setSelectedStart] = useState('')
  const [saving, setSaving] = useState(false)
  const submitting = useRef(false)
  const [error, setError] = useState('')

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (
      offer.status !== 'available' ||
      !active ||
      busy ||
      !verified ||
      !selectedStart ||
      submitting.current
    )
      return
    const form = new FormData(event.currentTarget)
    submitting.current = true
    setSaving(true)
    setError('')
    try {
      const response = await fetch('/api/chat-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          offerId,
          eventTypeId: offer.eventTypeId,
          start: form.get('start'),
          name: form.get('name'),
          email: form.get('email'),
          turnstileToken: token,
        }),
      })
      const result = await response.json()
      const parsed = bookingReceiptSchema.safeParse(result)
      if (response.ok && parsed.success) setReceipt(parsed.data)
      else
        setError(
          typeof result?.error === 'string'
            ? result.error
            : 'Check your email for a booking update before trying again.',
        )
    } catch {
      setError('Check your email for a booking update before trying again.')
    } finally {
      submitting.current = false
      setSaving(false)
      onConsumeToken()
    }
  }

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
    const times = offer.time ? `slots at ${offer.time}` : 'matching times'
    return (
      <p className="chat-note">
        {offer.through && offer.through !== offer.date
          ? `No ${times} from ${date} through ${formatDay(offer.through)}`
          : `No ${times} on ${date}`}{' '}
        ({offer.timeZone}). Try a different date or time.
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
        <form onSubmit={confirm}>
          <FieldSet disabled={busy || saving}>
            <FieldSet>
              <FieldLegend>Choose a time</FieldLegend>
              <div className="chat-booking-times">
                {offer.starts.map((start) => (
                  <FieldLabel key={start}>
                    <input
                      type="radio"
                      name="start"
                      value={start}
                      required
                      checked={selectedStart === start}
                      onChange={() => {
                        setSelectedStart(start)
                        setError('')
                      }}
                    />
                    {formatTime(start, offer.timeZone)}
                  </FieldLabel>
                ))}
              </div>
            </FieldSet>
            {selectedStart && (
              <>
                <FieldGroup className="gap-4">
                  <p className="chat-note">
                    Enter your name and email for the invitation.
                  </p>
                  <div className="chat-contact-optional">
                    <Field>
                      <FieldLabel htmlFor={`${id}-name`}>Name</FieldLabel>
                      <Input
                        id={`${id}-name`}
                        name="name"
                        autoComplete="name"
                        required
                        maxLength={120}
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
                      <Input
                        id={`${id}-email`}
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        maxLength={254}
                      />
                    </Field>
                  </div>
                </FieldGroup>
                {error && (
                  <p className="feedback-error" role="alert">
                    {error}
                  </p>
                )}
                <Button type="submit" disabled={!verified}>
                  {saving ? 'Booking…' : 'Confirm booking'}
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
