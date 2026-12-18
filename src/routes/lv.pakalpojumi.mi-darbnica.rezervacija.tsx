import { createFileRoute } from '@tanstack/react-router'
import {
  WorkshopStatus,
  WorkshopStatusSkeleton,
} from '@/components/workshop-status'
import { loadWorkshopStatus } from '@/lib/workshop-loader'
import { workshopCopy } from '../../shared/workshop'
export const Route = createFileRoute('/lv/pakalpojumi/mi-darbnica/rezervacija')(
  {
    pendingComponent: () => <WorkshopStatusSkeleton locale="lv" />,
    pendingMs: 0,
    pendingMinMs: 0,
    validateSearch: (q: Record<string, unknown>) => ({
      session_id:
        typeof q.session_id === 'string'
          ? q.session_id.slice(0, 250)
          : undefined,
    }),
    loaderDeps: ({ search }) => ({ sessionId: search.session_id }),
    loader: ({ deps }) =>
      loadWorkshopStatus({ data: { locale: 'lv', ...deps } }),
    headers: () => ({
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
    }),
    head: () => ({
      meta: [
        { title: workshopCopy.lv.paid },
        { name: 'robots', content: 'noindex, nofollow' },
      ],
    }),
    component: function Status() {
      const { booking, contactEmail } = Route.useLoaderData()
      return (
        <WorkshopStatus
          locale="lv"
          booking={booking}
          contactEmail={contactEmail}
        />
      )
    },
  },
)
