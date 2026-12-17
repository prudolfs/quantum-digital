import { Link } from '@tanstack/react-router'
import { ConvexProvider, ConvexReactClient, useQuery } from 'convex/react'
import { ArrowRight, CalendarDays } from 'lucide-react'
import { ActionIcon } from '@/components/action-icon'
import { buttonVariants } from '@/components/ui/button'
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

let convex: ConvexReactClient | undefined

type WorkshopStatusProps = {
  locale: WorkshopLocale
  booking: WorkshopBookingReturn
  contactEmail: string
}

export function WorkshopStatus(props: WorkshopStatusProps) {
  const { proof } = props.booking
  if (proof && publicEnv.VITE_CONVEX_URL && typeof window !== 'undefined') {
    convex ??= new ConvexReactClient(publicEnv.VITE_CONVEX_URL, {
      verbose: false,
    })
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

function WorkshopStatusPanel({
  locale,
  booking,
  contactEmail,
  order,
}: WorkshopStatusProps & { order: WorkshopOrderStatus }) {
  const copy = workshopCopy[locale]
  const message = {
    pending: copy.pending,
    preparing: copy.received,
    ready: copy.bookingReady,
    review: copy.bookingReview,
    refunded: copy.bookingRefunded,
    unavailable: booking.reference ? copy.bookingLost : copy.unavailable,
  }[order.status]
  return (
    <section className="detail-panel workshop-booking-status" data-page-reveal>
      <h1 className="display-title">{copy.paid}</h1>
      <p className="body-copy" role="status">
        {message}
      </p>
      {order.status === 'ready' && (
        <a
          className={buttonVariants({ className: 'work-action' })}
          href={order.bookingUrl}
          rel="noreferrer"
        >
          {copy.bookWorkshop} <ActionIcon icon={CalendarDays} />
        </a>
      )}
      {booking.reference && (
        <p className="body-copy">
          {copy.bookingReference}{' '}
          <code className="break-all">{booking.reference}</code>
          {' · '}
          <a className="text-link" href={`mailto:${contactEmail}`}>
            {copy.bookingSupport}
          </a>
        </p>
      )}
      <Link className="text-link" to={workshopPaths[locale]}>
        {copy.title} <ActionIcon icon={ArrowRight} />
      </Link>
    </section>
  )
}
