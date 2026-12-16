import { createFileRoute } from '@tanstack/react-router'
import { WorkshopPage } from '@/components/workshop-page'
import { loadWorkshopCheckout } from '@/lib/workshop-loader'
import { workshopHead } from '@/lib/workshop-seo'
export const Route = createFileRoute('/services/diy-consulting/')({
  head: () => workshopHead('en'),
  loader: () => loadWorkshopCheckout(),
  component: function Landing() {
    return <WorkshopPage locale="en" checkout={Route.useLoaderData()} />
  },
})
