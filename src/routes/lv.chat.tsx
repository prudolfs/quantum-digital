import { createFileRoute } from '@tanstack/react-router'
import { workshopSlug } from '../../shared/workshop'
import {
  ChatScreen,
  loadChatPage,
  redirectLegacyWorkshopChat,
  validateChatSearch,
} from './chat'

export const Route = createFileRoute('/lv/chat')({
  beforeLoad: ({ search }) =>
    redirectLegacyWorkshopChat('/lv/chat', search.service),
  validateSearch: validateChatSearch,
  loader: () => loadChatPage(true),
  head: () => ({
    meta: [
      { title: 'Parunāsim par MI konsultāciju | Quantum Digital' },
      { name: 'robots', content: 'noindex, follow' },
    ],
  }),
  component: function LatvianChat() {
    return (
      <ChatScreen
        content={Route.useLoaderData()}
        requestedService={workshopSlug}
        locale="lv"
      />
    )
  },
})
