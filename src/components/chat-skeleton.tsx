import { BrandLink } from '@/components/brand-link'
import { Skeleton } from '@/components/ui/skeleton'

export function ChatContentSkeleton({ label }: { label: string }) {
  return (
    <div className="chat-skeleton" role="status">
      <span className="sr-only">{label}</span>
      <div
        className="chat-skeleton-intro flex flex-col gap-4"
        aria-hidden="true"
      >
        <Skeleton className="h-4 w-44 max-w-full" />
        <Skeleton className="h-12 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/5" />
      </div>
      <div className="starter-prompts" aria-hidden="true">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
        ))}
      </div>
    </div>
  )
}

export function ChatComposerSkeleton() {
  return (
    <div className="chat-dock chat-skeleton" aria-hidden="true">
      <div className="chat-composer">
        <Skeleton className="my-auto h-4 flex-1" />
        <Skeleton className="size-11 rounded-full" />
      </div>
      <Skeleton className="chat-dock-note mx-auto h-3 w-36" />
    </div>
  )
}

export function ChatResponseSkeleton({ label }: { label: string }) {
  return (
    <div className="chat-skeleton flex flex-col gap-3" role="status">
      <span className="sr-only">{label}</span>
      <Skeleton className="h-4 w-3/4" aria-hidden="true" />
      <Skeleton className="h-4 w-1/2" aria-hidden="true" />
    </div>
  )
}

export function ChatRouteSkeleton({ locale = 'en' }: { locale?: 'en' | 'lv' }) {
  return (
    <main className="chat-page chat-page--live" id="main-content">
      <div
        className="chat-background section-pattern section-pattern--hexagons"
        aria-hidden="true"
      />
      <header className="chat-topbar section-shell">
        <div className="chat-topbar-surface navigation-surface">
          <BrandLink />
        </div>
      </header>
      <div className="chat-scroll">
        <div className="chat-content">
          <ChatContentSkeleton
            label={locale === 'lv' ? 'Ielādē sarunu…' : 'Loading conversation…'}
          />
        </div>
      </div>
      <ChatComposerSkeleton />
    </main>
  )
}
