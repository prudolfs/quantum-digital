import { ActionIcon } from '@/components/action-icon'
import { Link } from '@tanstack/react-router'
import { MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function ChatLink({
  className,
  label = 'Tell me about your project',
  service,
}: {
  className?: string
  label?: string
  service?: string
}) {
  return (
    <Button
      render={<Link to="/chat" search={{ service }} />}
      nativeButton={false}
      role="link"
      variant="text"
      size="lg"
      className={className}
    >
      {label} <ActionIcon icon={MessageSquare} />
    </Button>
  )
}
