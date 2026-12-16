import { createFileRoute } from '@tanstack/react-router'
import { ChatScreen, loadChatPage, validateChatSearch } from './chat'

export const Route = createFileRoute('/lv/chat')({
  validateSearch: validateChatSearch,
  loader: () => loadChatPage(),
  head: () => ({
    meta: [
      { title: 'Parunāsim par darbnīcu | Quantum Digital' },
      { name: 'robots', content: 'noindex, follow' },
    ],
  }),
  component: function LatvianChat() {
    return (
      <ChatScreen
        content={Route.useLoaderData()}
        requestedService="diy-consulting"
        locale="lv"
      />
    )
  },
})
