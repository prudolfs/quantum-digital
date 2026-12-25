import { useEffect, useRef, useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { Link } from '@tanstack/react-router'
import { ConvexProvider, ConvexReactClient, useQuery } from 'convex/react'
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  LoaderCircle,
  Mail,
} from 'lucide-react'
import { HeroEmphasis } from '@/components/hero'
import { WorkModel } from '@/components/work-model'
import type { WorkModelArt } from '@/lib/work-model-config'
import { AnimatedDetails } from '@/components/animated-details'
import { ActionIcon } from '@/components/action-icon'
import { publicEnv } from '@/env'
import { api } from '../../convex/_generated/api'
import {
  workshopCopy,
  workshopPaths,
  type WorkshopLocale,
} from '../../shared/workshop'
import type {
  WorkshopBookingReturn,
  WorkshopOrderProof,
  WorkshopOrderStatus,
} from '../../shared/workshop-order'

const paymentArt: WorkModelArt = {
  model: '/work/payment/payment-hero.glb',
  poster: '/work/payment/payment-hero.webp',
  mobilePoster: '/work/payment/payment-hero.webp',
  width: 1200,
  height: 1000,
  alt: '',
  camera: [4.2, 5.4, 11],
  target: [0, 0, 0],
  horizontalSpan: 5.65,
  verticalSpan: (5.65 * 5) / 6,
  cropShift: [0, 0],
}

const errorArt: WorkModelArt = {
  ...paymentArt,
  model: '/work/payment/payment-error.glb',
  poster: '/work/payment/payment-error.webp',
  mobilePoster: '/work/payment/payment-error.webp',
}

export function WorkshopStatusSkeleton({ locale }: { locale: WorkshopLocale }) {
  return (
    <section className="detail-panel workshop-booking-status">
      <BookingPlaceholder locale={locale} />
    </section>
  )
}

function BookingPlaceholder({ locale }: { locale: WorkshopLocale }) {
  return (
    <>
      <div className="booking-copy booking-skeleton" role="status">
        <div className="flex w-full flex-col gap-3" aria-hidden="true">
          <Skeleton className="h-12 w-3/5" />
          <Skeleton className="h-12 w-4/5" />
        </div>
        <p className="body-copy">{workshopCopy[locale].pending}</p>
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <div className="booking-art booking-skeleton" aria-hidden="true">
        <Skeleton className="mx-auto aspect-[1.58] w-2/3 -rotate-12 rounded-2xl" />
      </div>
    </>
  )
}

const convex = publicEnv.VITE_CONVEX_URL
  ? new ConvexReactClient(publicEnv.VITE_CONVEX_URL, { verbose: false })
  : undefined

type WorkshopStatusProps = {
  locale: WorkshopLocale
  booking: WorkshopBookingReturn
  contactEmail: string
}

export function WorkshopStatus(props: WorkshopStatusProps) {
  const card = useRef<HTMLElement>(null)
  const [entered, setEntered] = useState(false)
  useEffect(() => {
    // The entrance starts at first paint and can finish before hydration.
    const entrance = card.current
      ?.getAnimations()
      .find(
        (animation) =>
          'animationName' in animation &&
          animation.animationName === 'booking-enter',
      )
    if (!entrance) {
      setEntered(true)
      return
    }
    const finish = () => setEntered(true)
    entrance.addEventListener('finish', finish)
    entrance.addEventListener('cancel', finish)
    return () => {
      entrance.removeEventListener('finish', finish)
      entrance.removeEventListener('cancel', finish)
    }
  }, [])
  return (
    <section ref={card} className="detail-panel workshop-booking-status">
      {entered ? (
        <WorkshopContent {...props} />
      ) : (
        <BookingPlaceholder locale={props.locale} />
      )}
    </section>
  )
}

function WorkshopContent(props: WorkshopStatusProps) {
  const { proof } = props.booking
  if (proof && convex) {
    return (
      <ConvexProvider client={convex}>
        <LiveWorkshopStatus {...props} proof={proof} />
      </ConvexProvider>
    )
  }
  return <WorkshopStatusPanel {...props} order={props.booking.order} />
}

function LiveWorkshopStatus(
  props: WorkshopStatusProps & { proof: WorkshopOrderProof },
) {
  const order = useQuery(api.workshopOrders.watch, props.proof)
  return <WorkshopStatusPanel {...props} order={order ?? props.booking.order} />
}

type PanelProps = WorkshopStatusProps & { order: WorkshopOrderStatus }

function WorkshopStatusPanel(props: PanelProps) {
  const { status } = props.order
  const [delayed, setDelayed] = useState(false)
  useEffect(() => {
    if (status !== 'pending') return
    const timer = setTimeout(() => setDelayed(true), 30_000)
    return () => clearTimeout(timer)
  }, [status])
  if (status === 'pending' && !delayed)
    return <BookingPlaceholder locale={props.locale} />
  return <WorkshopResult {...props} />
}

function WorkshopResult({ locale, booking, contactEmail, order }: PanelProps) {
  const copy = workshopCopy[locale]
  const confirmed = order.status === 'ready' || order.status === 'preparing'
  const errorTitle =
    order.status === 'review'
      ? copy.bookingError
      : order.status === 'unavailable'
        ? copy.paymentError
        : null
  const [lead, highlight] = confirmed
    ? [copy.payment, copy.confirmed]
    : (errorTitle ?? copy.paid).split(' ')
  const needsHelp = !confirmed
  const supportUrl = booking.reference
    ? `mailto:${contactEmail}?subject=${encodeURIComponent(copy.title)}&body=${encodeURIComponent(copy.bookingReference + ' ' + booking.reference)}`
    : null
  const message = {
    pending: copy.pending,
    preparing: copy.received,
    ready: copy.bookingReady,
    review: copy.bookingReview,
    refunded: copy.bookingRefunded,
    unavailable: booking.reference ? copy.bookingLost : copy.unavailable,
  }[order.status]
  return (
    <>
      <div className="booking-copy" data-error={errorTitle ? true : undefined}>
        <h1 className="display-title" aria-label={`${lead} ${highlight}`}>
          {lead} <HeroEmphasis key={highlight} text={highlight} reveal />
        </h1>
        <p className="body-copy" role="status">
          {message}
        </p>
        {order.status === 'ready' && (
          <a
            className="booking-action"
            href={order.bookingUrl}
            rel="noreferrer"
          >
            {copy.bookWorkshop} <ActionIcon icon={CalendarDays} />
          </a>
        )}
        {order.status === 'ready' &&
          order.emailState &&
          order.emailState !== 'queued' && (
            <p className="chat-note" role="status">
              {order.emailState === 'sent' ? copy.emailSent : copy.emailFailed}
            </p>
          )}
        {order.status === 'preparing' && (
          <button
            type="button"
            disabled
            aria-busy="true"
            data-checkout-pending
            className="booking-action"
          >
            {copy.bookWorkshop} <ActionIcon icon={LoaderCircle} />
          </button>
        )}
        {supportUrl && needsHelp && (
          <a className="booking-action" href={supportUrl}>
            {copy.bookingSupport} <ActionIcon icon={Mail} />
          </a>
        )}
        {supportUrl && (
          <AnimatedDetails
            summary={
              <>
                <ChevronRight aria-hidden="true" size={18} strokeWidth={2.5} />
                {needsHelp ? copy.bookingReference : copy.helpBooking}
              </>
            }
          >
            {!needsHelp && (
              <a className="booking-email" href={supportUrl}>
                {contactEmail}
              </a>
            )}
            <p>
              {!needsHelp && copy.bookingReference}{' '}
              <code>{booking.reference}</code>
            </p>
          </AnimatedDetails>
        )}
        {!supportUrl && order.status === 'unavailable' && (
          <Link className="text-link" to={workshopPaths[locale]}>
            {copy.title} <ActionIcon icon={ArrowRight} />
          </Link>
        )}
      </div>
      {(confirmed || errorTitle) && (
        <div className="booking-art" aria-hidden="true">
          <WorkModel art={errorTitle ? errorArt : paymentArt} />
        </div>
      )}
    </>
  )
}
