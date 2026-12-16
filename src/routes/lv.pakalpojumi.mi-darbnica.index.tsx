import { createFileRoute } from '@tanstack/react-router'
import { WorkshopPage } from '@/components/workshop-page'
import { loadWorkshopCheckout } from '@/lib/workshop-loader'
import { workshopHead } from '@/lib/workshop-seo'
export const Route = createFileRoute('/lv/pakalpojumi/mi-darbnica/')({
  head: () => workshopHead('lv'),
  loader: () => loadWorkshopCheckout(),
  component: function Landing() {
    return <WorkshopPage locale="lv" checkout={Route.useLoaderData()} />
  },
})
