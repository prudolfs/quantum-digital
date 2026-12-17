import {
  QueryClient,
  QueryClientProvider,
  useInfiniteQuery,
} from '@tanstack/react-query'
import { inquiryPosition, positionBetween } from '../../shared/inquiry-order'
import { Fragment, useEffect, useRef, useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import type { FunctionReturnType } from 'convex/server'
import type { DateRange } from 'react-day-picker'
import { format } from 'date-fns'
import {
  ArrowRight,
  Play,
  Bot,
  UserRound,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Check,
  Copy,
  LoaderCircle,
  Archive,
  ArchiveRestore,
  ArrowDown,
  GripVertical,
  MessageSquare,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { toast } from '@/components/ui/toast'
import type { api } from '../../convex/_generated/api'
import type { InboxFilters, InquirySummary } from '../../shared/inquiry-admin'
import { inquiryStatuses } from '../../shared/inquiry'
import {
  archiveInquiry,
  assistWithInquiry,
  sendInquiryMessage,
  changeInquiryStatus,
  deleteInquiry,
  loadInquiry,
  loadInquiryMessages,
  loadMoreInquiries,
  summarizeInquiry,
} from '@/server/admin'
import { AdminSelect } from '@/components/admin-select'
import { AdminConfirm } from '@/components/admin-confirm'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from '@/components/ui/empty'

type InboxPage = FunctionReturnType<typeof api.inquiries.inbox>
type InquiryDetail = FunctionReturnType<typeof api.inquiries.detail>
type InquiryCard = InboxPage['page'][number]
type BoardDrop = {
  status: InquiryCard['status']
  anchor?: { id: InquiryCard['_id']; side: 'before' | 'after' }
}
const statusLabels = { new: 'New', contacted: 'Contacted', closed: 'Closed' }
const statusOptions = inquiryStatuses.map((value) => ({
  value,
  label: statusLabels[value],
}))
const dateTime = (time: number) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Riga',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(time)
const shortDate = (time: number) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Riga',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(time)
const calendarDate = (value?: string) =>
  value ? new Date(`${value}T12:00:00`) : undefined

function StatusBadge({ status }: { status: keyof typeof statusLabels }) {
  return (
    <Badge
      variant="outline"
      className="inbox-chip"
      data-inquiry-status={status}
    >
      {statusLabels[status]}
    </Badge>
  )
}

function insertionIndex(column: InquiryCard[], anchor: BoardDrop['anchor']) {
  if (!anchor) return 0
  const index = column.findIndex((item) => item._id === anchor.id)
  return index < 0 ? 0 : index + Number(anchor.side === 'after')
}

export function AdminInbox({
  page,
  filters,
}: {
  page: InboxPage
  filters: InboxFilters
}) {
  const router = useRouter()
  const [selected, setSelected] = useState<InquiryCard | null>(null)
  const [deleting, setDeleting] = useState<InquiryCard | null>(null)
  const [archivePage, setArchivePage] = useState(0)
  const [archivePageSize, setArchivePageSize] = useState(10)
  const [older, setOlder] = useState<InboxPage[]>([])
  const [changes, setChanges] = useState<
    Record<string, Partial<InquiryCard> | null>
  >({})
  const moving = useRef(new Set<string>())
  const [dragged, setDragged] = useState<{ id: string; height: number }>()
  const [dropTarget, setDropTarget] = useState<BoardDrop>()
  const [busy, setBusy] = useState(false)
  const last = older.at(-1) ?? page
  const byId = new Map(page.page.map((item) => [item._id, item]))
  for (const batch of older)
    for (const item of batch.page)
      if (!byId.has(item._id)) byId.set(item._id, item)
  const cards = [...byId.values()].flatMap((item) =>
    changes[item._id] === null ? [] : [{ ...item, ...changes[item._id] }],
  )
  const visibleArchivePage = Math.min(
    archivePage,
    Math.max(0, Math.ceil(cards.length / archivePageSize) - 1),
  )
  const archiveStart = visibleArchivePage * archivePageSize
  const archiveEnd = Math.min(archiveStart + archivePageSize, cards.length)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [range, setRange] = useState<DateRange | undefined>(
    filters.from
      ? { from: calendarDate(filters.from), to: calendarDate(filters.to) }
      : undefined,
  )

  async function navigate(next: InboxFilters) {
    setBusy(true)
    try {
      await router.navigate({
        to: '/admin',
        search: next,
      })
    } catch {
      toast.add({
        type: 'error',
        title: 'The inbox couldn’t be loaded. Please retry.',
      })
    } finally {
      setBusy(false)
    }
  }
  function clearDrag() {
    setDragged(undefined)
    setDropTarget(undefined)
  }

  function columnCards(status: InquiryCard['status'], excluding?: string) {
    const column = cards.filter(
      (item) => item.status === status && item._id !== excluding,
    )
    // The filter returns a fresh array.
    // eslint-disable-next-line unicorn/no-array-sort
    return column.sort((a, b) => inquiryPosition(a) - inquiryPosition(b))
  }

  async function move(inquiry: InquiryCard, target: BoardDrop) {
    const { status, anchor } = target
    if (
      moving.current.has(inquiry._id) ||
      (!anchor && inquiry.status === status)
    )
      return
    const id = inquiry._id
    const column = columnCards(status, id)
    const index = insertionIndex(column, anchor)
    const boardPosition = positionBetween(column[index - 1], column[index])
    const previous = changes[id]
    moving.current.add(id)
    setChanges((current) => ({
      ...current,
      [id]: { ...current[id], status, boardPosition },
    }))
    try {
      const result = await changeInquiryStatus({
        data: { inquiryId: id, status, anchor },
      })
      setChanges((current) => {
        const next = {
          ...current,
          [id]: { ...current[id], boardPosition: result.boardPosition },
        }
        for (const adjustment of result.adjusted)
          if (
            current[adjustment.id] !== null &&
            !moving.current.has(adjustment.id)
          )
            next[adjustment.id] = {
              ...current[adjustment.id],
              boardPosition: adjustment.boardPosition,
            }
        return next
      })
      return true
    } catch {
      setChanges((current) => ({ ...current, [id]: previous }))
      toast.add({ type: 'error', title: 'The inquiry couldn’t be moved.' })
      return false
    } finally {
      moving.current.delete(id)
    }
  }
  async function loadMore() {
    if (busy || last.isDone) return
    setBusy(true)
    try {
      const result = await loadMoreInquiries({
        data: { ...filters, cursor: last.continueCursor },
      })
      setOlder((current) => [...current, result])
    } catch {
      toast.add({ type: 'error', title: 'Older inquiries couldn’t be loaded.' })
    } finally {
      setBusy(false)
    }
  }
  async function showArchivePage(
    index: number,
    size = archivePageSize,
    removedId?: string,
  ) {
    if (busy) return
    const targetCount = (index + 1) * size
    let current = last
    const known = new Set(
      cards.filter((card) => card._id !== removedId).map((card) => card._id),
    )
    const loaded: InboxPage[] = []
    setBusy(true)
    try {
      while (known.size < targetCount && !current.isDone) {
        const next = await loadMoreInquiries({
          data: { ...filters, cursor: current.continueCursor },
        })
        loaded.push(next)
        for (const card of next.page)
          if (card._id !== removedId && changes[card._id] !== null)
            known.add(card._id)
        current = next
      }
      setArchivePageSize(size)
      setArchivePage(
        Math.min(index, Math.max(0, Math.ceil(known.size / size) - 1)),
      )
    } catch {
      toast.add({
        type: 'error',
        title: 'The archive page couldn’t be loaded.',
      })
    } finally {
      if (loaded.length) setOlder((batches) => [...batches, ...loaded])
      setBusy(false)
    }
  }

  async function toggleArchive(inquiry: InquiryCard) {
    if (busy) return
    setBusy(true)
    try {
      await archiveInquiry({
        data: { inquiryId: inquiry._id, archived: !inquiry.archivedAt },
      })
      setSelected(null)
      setChanges((current) => ({ ...current, [inquiry._id]: null }))
      if (filters.archived && !last.isDone)
        await showArchivePage(visibleArchivePage, archivePageSize, inquiry._id)
    } catch {
      toast.add({ type: 'error', title: 'The inquiry couldn’t be updated.' })
    } finally {
      setBusy(false)
    }
  }
  async function remove() {
    if (!deleting || deleteBusy) return
    setDeleteBusy(true)
    try {
      await deleteInquiry({ data: { inquiryId: deleting._id } })
      if (selected?._id === deleting._id) setSelected(null)
      setChanges((current) => ({ ...current, [deleting._id]: null }))
      setDeleting(null)
      toast.add({ type: 'success', title: 'Inquiry deleted.' })
      if (filters.archived && !last.isDone)
        await showArchivePage(visibleArchivePage, archivePageSize, deleting._id)
    } catch {
      toast.add({
        type: 'error',
        title: 'The inquiry wasn’t deleted. Please retry.',
      })
    } finally {
      setDeleteBusy(false)
    }
  }
  const dateLabel = filters.from
    ? `${format(calendarDate(filters.from)!, 'd MMM yyyy')}${filters.to && filters.to !== filters.from ? ` – ${format(calendarDate(filters.to)!, 'd MMM yyyy')}` : ''}`
    : 'Any date'

  function cardButtons(inquiry: InquiryCard) {
    return (
      <div className="inbox-card-buttons">
        <Button
          size="icon"
          variant="ghost"
          aria-label="View inquiry"
          title="View inquiry"
          onClick={() => setSelected(inquiry)}
        >
          <ArrowRight />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          disabled={busy}
          aria-label={inquiry.archivedAt ? 'Restore' : 'Archive'}
          title={inquiry.archivedAt ? 'Restore' : 'Archive'}
          onClick={() => void toggleArchive(inquiry)}
        >
          {inquiry.archivedAt ? <ArchiveRestore /> : <Archive />}
        </Button>
        <Button
          size="icon"
          variant="ghost"
          aria-label={`Delete inquiry from ${inquiry.name}`}
          title="Delete inquiry"
          onClick={() => setDeleting(inquiry)}
        >
          <Trash2 />
        </Button>
      </div>
    )
  }

  return (
    <div className="admin-inbox" aria-busy={busy}>
      <div className="inbox-toolbar">
        <Button
          size="icon"
          variant="outline"
          aria-pressed={Boolean(filters.archived)}
          disabled={busy}
          aria-label={filters.archived ? 'Back to inbox' : 'View archive'}
          title={filters.archived ? 'Back to inbox' : 'View archive'}
          onClick={() =>
            void navigate({ ...filters, archived: !filters.archived })
          }
        >
          {filters.archived ? <ArchiveRestore /> : <Archive />}
        </Button>
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                size="icon"
                disabled={busy}
                aria-label={`Filter by date: ${dateLabel}`}
                title={`Filter by date: ${dateLabel}`}
              />
            }
          >
            <CalendarDays />
          </PopoverTrigger>
          <PopoverContent
            className="w-auto p-0"
            align="start"
            aria-label="Submission date range"
          >
            <Calendar
              mode="range"
              selected={range}
              onSelect={setRange}
              defaultMonth={range?.from}
              numberOfMonths={1}
            />
            <div className="flex justify-between gap-3 p-3">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setRange(undefined)
                  setCalendarOpen(false)
                  void navigate({
                    ...filters,
                    from: undefined,
                    to: undefined,
                    cursor: undefined,
                  })
                }}
              >
                Clear dates
              </Button>
              <Button
                size="sm"
                disabled={!range?.from}
                onClick={() => {
                  if (!range?.from) return
                  setCalendarOpen(false)
                  void navigate({
                    ...filters,
                    from: format(range.from, 'yyyy-MM-dd'),
                    to: format(range.to ?? range.from, 'yyyy-MM-dd'),
                    cursor: undefined,
                  })
                }}
              >
                Apply dates
              </Button>
            </div>
          </PopoverContent>
        </Popover>
        {filters.from && (
          <Button
            size="icon"
            variant="ghost"
            aria-label="Clear dates"
            title="Clear dates"
            disabled={busy}
            onClick={() => void navigate({ archived: filters.archived })}
          >
            <X />
          </Button>
        )}
      </div>
      {filters.archived ? (
        <>
          <div
            className="inbox-archive"
            role="region"
            aria-label="Archived inquiries"
            tabIndex={0}
          >
            {cards.length ? (
              <table>
                <thead>
                  <tr>
                    <th scope="col">Inquiry</th>
                    <th scope="col">Status</th>
                    <th scope="col">Archived</th>
                    <th scope="col">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {cards.slice(archiveStart, archiveEnd).map((inquiry) => (
                    <tr
                      key={inquiry._id}
                      data-testid="inquiry-card"
                      data-inquiry-status={inquiry.status}
                      data-inquiry-source={inquiry.source}
                    >
                      <th scope="row">
                        <h3>{inquiry.name}</h3>
                        {inquiry.source === 'workshop' && (
                          <Badge
                            variant="outline"
                            className="inbox-chip"
                            data-inquiry-source="workshop"
                          >
                            Workshop
                          </Badge>
                        )}
                        <p className="inbox-preview">{inquiry.summary}</p>
                      </th>
                      <td>
                        <StatusBadge status={inquiry.status} />
                      </td>
                      <td>
                        {inquiry.archivedAt && shortDate(inquiry.archivedAt)}
                      </td>
                      <td>{cardButtons(inquiry)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="inbox-column-empty">No archived inquiries</p>
            )}
          </div>
          {(cards.length > 0 || !last.isDone) && (
            <nav
              className="inbox-archive-pages"
              aria-label="Archive pagination"
            >
              <label>
                Rows per page
                <select
                  value={archivePageSize}
                  disabled={busy}
                  onChange={(event) =>
                    void showArchivePage(0, Number(event.target.value))
                  }
                >
                  {[10, 20, 50].map((size) => (
                    <option value={size} key={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>
              <div className="inbox-archive-page-controls">
                <span role="status">
                  {cards.length ? `${archiveStart + 1}–${archiveEnd}` : '0'}
                  {last.isDone ? ` of ${cards.length}` : ''}
                </span>
                <Button
                  size="icon"
                  variant="outline"
                  aria-label="Previous archive page"
                  title="Previous archive page"
                  disabled={busy || visibleArchivePage === 0}
                  onClick={() => void showArchivePage(visibleArchivePage - 1)}
                >
                  <ChevronLeft />
                </Button>
                <Button
                  size="icon"
                  variant="outline"
                  aria-label="Next archive page"
                  title="Next archive page"
                  disabled={busy || (archiveEnd >= cards.length && last.isDone)}
                  onClick={() => void showArchivePage(visibleArchivePage + 1)}
                >
                  <ChevronRight />
                </Button>
              </div>
            </nav>
          )}
        </>
      ) : (
        <div
          className="inbox-grid"
          tabIndex={0}
          role="region"
          aria-label="Inquiry board"
        >
          {inquiryStatuses.map((status) => {
            const column = columnCards(status)
            const target =
              dropTarget?.status === status ? dropTarget : undefined
            const otherCards = column.filter((card) => card._id !== dragged?.id)
            const index = target
              ? insertionIndex(otherCards, target.anchor)
              : -1
            const marker = (
              <div
                className="inbox-drop-preview"
                aria-hidden="true"
                style={{ height: dragged?.height }}
              />
            )
            return (
              <section
                key={status}
                className="inbox-column"
                aria-label={statusLabels[status]}
                data-inquiry-status={status}
                data-drop-target={Boolean(target) || undefined}
                onDragOver={(event) => {
                  if (!dragged) return
                  event.preventDefault()
                  event.dataTransfer.dropEffect = 'move'
                  const element =
                    event.target instanceof Element ? event.target : null
                  if (element?.closest('.inbox-drop-preview')) return
                  const hovered =
                    element?.closest<HTMLElement>('[data-inquiry-id]')
                  const card = otherCards.find(
                    (item) => item._id === hovered?.dataset.inquiryId,
                  )
                  if (hovered && !card) return
                  const atTop = Boolean(element?.closest('h2'))
                  const neighbor =
                    card ?? (atTop ? otherCards[0] : otherCards.at(-1))
                  const rect = card && hovered?.getBoundingClientRect()
                  const side: 'before' | 'after' = (
                    rect ? event.clientY < rect.top + rect.height / 2 : atTop
                  )
                    ? 'before'
                    : 'after'
                  const anchor = neighbor
                    ? { id: neighbor._id, side }
                    : undefined
                  setDropTarget((current) =>
                    current?.status === status &&
                    current.anchor?.id === anchor?.id &&
                    current.anchor?.side === anchor?.side
                      ? current
                      : { status, anchor },
                  )
                }}
                onDragLeave={(event) => {
                  if (
                    event.relatedTarget instanceof Node &&
                    event.currentTarget.contains(event.relatedTarget)
                  )
                    return
                  setDropTarget((current) =>
                    current?.status === status ? undefined : current,
                  )
                }}
                onDrop={(event) => {
                  event.preventDefault()
                  const card = cards.find(
                    (item) =>
                      item._id ===
                      event.dataTransfer.getData('application/x-inquiry'),
                  )
                  clearDrag()
                  if (card) void move(card, target ?? { status })
                }}
              >
                <h2 className="inbox-column-title">
                  <StatusBadge status={status} />
                </h2>
                {column.map((inquiry) => (
                  <Fragment key={inquiry._id}>
                    {index >= 0 &&
                      otherCards[index]?._id === inquiry._id &&
                      marker}
                    <article
                      key={inquiry._id}
                      className="inbox-compact-card"
                      data-testid="inquiry-card"
                      data-inquiry-id={inquiry._id}
                      data-inquiry-source={inquiry.source}
                      data-dragging={dragged?.id === inquiry._id || undefined}
                      draggable
                      onDragStart={(event) => {
                        if (moving.current.has(inquiry._id)) {
                          event.preventDefault()
                          return
                        }
                        event.dataTransfer.setData(
                          'application/x-inquiry',
                          inquiry._id,
                        )
                        event.dataTransfer.effectAllowed = 'move'
                        setDragged({
                          id: inquiry._id,
                          height: event.currentTarget.offsetHeight,
                        })
                      }}
                      onDragEnd={clearDrag}
                    >
                      <div className="inbox-card-title">
                        <GripVertical size={14} aria-hidden="true" />
                        <h3>{inquiry.name}</h3>
                        <time
                          dateTime={new Date(
                            inquiry._creationTime,
                          ).toISOString()}
                        >
                          {shortDate(inquiry._creationTime)}
                        </time>
                      </div>
                      <p className="inbox-preview">
                        {inquiry.summary.replace(/\s+/g, ' ').trim()}
                      </p>
                      <div className="inbox-card-actions">
                        {inquiry.source === 'workshop' && (
                          <Badge
                            variant="outline"
                            className="inbox-chip"
                            data-inquiry-source="workshop"
                          >
                            Workshop
                          </Badge>
                        )}
                        {cardButtons(inquiry)}
                      </div>
                    </article>
                  </Fragment>
                ))}
                {index === otherCards.length && marker}
                {!column.length && index < 0 && (
                  <p className="inbox-column-empty">No inquiries</p>
                )}
              </section>
            )
          })}
        </div>
      )}
      {!filters.archived && !last.isDone && (
        <div className="inbox-toolbar">
          <Button
            size="icon"
            variant="outline"
            aria-label="Load older inquiries"
            title="Load older inquiries"
            disabled={busy}
            onClick={() => void loadMore()}
          >
            <ArrowDown />
          </Button>
        </div>
      )}
      {selected && (
        <InquiryDialog
          key={selected._id}
          selected={cards.find((card) => card._id === selected._id) ?? selected}
          onMove={(status) =>
            move(cards.find((card) => card._id === selected._id) ?? selected, {
              status,
            })
          }
          onClose={() => setSelected(null)}
          onDelete={() => {
            if (selected) setDeleting(selected)
          }}
        />
      )}
      <AdminConfirm
        open={Boolean(deleting)}
        title="Delete this inquiry?"
        description={`Permanently delete ${deleting?.name ?? 'this visitor'}’s inquiry, saved conversation, summary, and internal messages. This cannot be undone.`}
        action="Delete inquiry"
        destructive
        busy={deleteBusy}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void remove()}
      />
    </div>
  )
}

function SummaryContent({ summary }: { summary: InquirySummary }) {
  const sections = [
    ['Requirements', summary.requirements],
    ['Constraints', summary.constraints],
    ['Next steps', summary.nextSteps],
    ['Open questions', summary.openQuestions],
  ] as const
  return (
    <div className="inquiry-ai-summary">
      <p>{summary.overview}</p>
      {sections
        .filter(([, items]) => items.length)
        .map(([title, items]) => (
          <section key={title}>
            <h4 className="inquiry-label">{title}</h4>
            <ul>
              {items.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
    </div>
  )
}

function InquiryDialog({
  selected,
  onClose,
  onDelete,
  onMove,
}: {
  selected: InquiryCard
  onMove: (status: InquiryCard['status']) => Promise<boolean | undefined>
  onClose: () => void
  onDelete: () => void
}) {
  const router = useRouter()
  const [detail, setDetail] = useState<InquiryDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [working, setWorking] = useState(false)
  const [summarizing, setSummarizing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [request, setRequest] = useState({ inquiryId: selected._id })
  const id = selected._id
  useEffect(() => {
    let active = true
    loadInquiry({ data: request })
      .then((result) => {
        if (active) setDetail(result)
      })
      .catch(() => {
        if (active) setError('This inquiry couldn’t be loaded. Please retry.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [request])

  async function updateStatus(value: string) {
    setWorking(true)
    try {
      if (await onMove(value as InquiryCard['status']))
        toast.add({ type: 'success', title: 'Status updated.' })
    } finally {
      setWorking(false)
    }
  }
  async function summarize() {
    if (!id || !detail || summarizing) return
    setSummarizing(true)
    try {
      const summary = await summarizeInquiry({ data: { inquiryId: id } })
      setDetail((current) =>
        current?.inquiry._id === id
          ? { ...current, summary, summarizedAt: Date.now() }
          : current,
      )
      await router.invalidate()
      toast.add({ type: 'success', title: 'Conversation summary saved.' })
    } catch {
      toast.add({
        type: 'error',
        title:
          'The conversation summary couldn’t be generated. Please try again.',
      })
    } finally {
      setSummarizing(false)
    }
  }

  return (
    <Dialog
      open={Boolean(selected)}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent
        className="inquiry-dialog flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-6xl flex-col gap-0 p-0 sm:max-w-6xl"
        data-inquiry-status={selected.status}
        data-inquiry-source={selected.source}
      >
        <DialogHeader className="shrink-0 gap-2 px-6 pb-5 pt-6 pr-12">
          <DialogTitle>{selected.name}</DialogTitle>
          <Button
            variant="ghost"
            size="icon"
            className="inquiry-dialog-delete"
            disabled={working}
            title="Delete inquiry"
            aria-label="Delete inquiry"
            onClick={onDelete}
          >
            <Trash2 />
          </Button>
          <DialogDescription>
            Submitted {selected ? dateTime(selected._creationTime) : ''} · Riga
            time
          </DialogDescription>
        </DialogHeader>
        <Separator />
        <div className="inquiry-dialog-grid">
          <div
            className="inquiry-dialog-main"
            role="region"
            aria-label="Inquiry details"
            tabIndex={0}
          >
            <div className="p-6">
              {loading && (
                <div
                  className="flex flex-col gap-4"
                  aria-label="Loading inquiry"
                >
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-28 w-full" />
                  <Skeleton className="h-40 w-full" />
                </div>
              )}
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setError('')
                      setLoading(true)
                      setRequest({ inquiryId: id })
                    }}
                  >
                    Retry
                  </Button>
                </Alert>
              )}
              {detail && !loading && (
                <>
                  <div className="inquiry-contact">
                    <a
                      className="text-link"
                      href={`mailto:${detail.inquiry.email}`}
                    >
                      {detail.inquiry.email}
                    </a>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Copy email address"
                      onClick={() => {
                        void navigator.clipboard
                          .writeText(detail.inquiry.email)
                          .then(() => setCopied(true))
                          .catch(() =>
                            toast.add({
                              type: 'error',
                              title: 'The email address couldn’t be copied.',
                            }),
                          )
                      }}
                    >
                      {copied ? <Check /> : <Copy />}
                    </Button>
                  </div>
                  <Tabs
                    defaultValue="details"
                    className="mt-4 min-w-0 flex-col"
                  >
                    <TabsList className="h-9 max-w-full self-start">
                      <TabsTrigger value="details">Inquiry</TabsTrigger>
                      {detail.inquiry.source === 'chat' && (
                        <TabsTrigger value="conversation">
                          Conversation ({detail.messages.length})
                        </TabsTrigger>
                      )}
                    </TabsList>
                    <TabsContent value="details" className="mt-3 min-w-0">
                      <FieldGroup>
                        <Field>
                          <FieldLabel
                            htmlFor="inquiry-status"
                            className="inquiry-label inquiry-label--status"
                          >
                            Status
                          </FieldLabel>
                          <AdminSelect
                            id="inquiry-status"
                            label="Inquiry status"
                            value={selected.status}
                            options={statusOptions}
                            disabled={working}
                            onChange={(value) => void updateStatus(value)}
                          />
                        </Field>
                      </FieldGroup>
                      {detail.inquiry.source === 'chat' && (
                        <section className="inquiry-detail-section">
                          <div className="inquiry-summary-heading">
                            <h3 className="inquiry-label inquiry-label--ai">
                              <Sparkles aria-hidden="true" />
                              Conversation summary
                            </h3>
                            {!detail.summary && (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={
                                  summarizing || !detail.messages.length
                                }
                                onClick={() => void summarize()}
                              >
                                {summarizing ? (
                                  <LoaderCircle
                                    className="animate-spin"
                                    data-icon="inline-start"
                                  />
                                ) : (
                                  <Sparkles data-icon="inline-start" />
                                )}
                                {summarizing
                                  ? 'Summarizing…'
                                  : 'Generate summary'}
                              </Button>
                            )}
                          </div>
                          {detail.summary ? (
                            <>
                              <SummaryContent summary={detail.summary} />
                              <p className="inquiry-note">
                                AI-generated
                                {detail.summarizedAt
                                  ? ` on ${shortDate(detail.summarizedAt)}`
                                  : ''}
                                . Check the conversation for context.
                              </p>
                            </>
                          ) : (
                            <p className="inquiry-note">
                              {detail.messages.length
                                ? 'Create a concise recap of the full saved conversation: requirements, constraints, next steps, and open questions.'
                                : 'The original conversation is unavailable for this inquiry. Its submitted project brief is shown below.'}
                            </p>
                          )}
                        </section>
                      )}
                      <Separator className="my-6" />
                      <section className="inquiry-detail-section">
                        <h3 className="inquiry-label inquiry-label--brief">
                          {detail.inquiry.source === 'workshop'
                            ? 'Workshop brief'
                            : 'Project brief'}
                        </h3>
                        <p className="inquiry-full-text">
                          {detail.inquiry.summary}
                        </p>
                      </section>
                      <dl className="inquiry-detail-facts">
                        <div>
                          <dt>Timing</dt>
                          <dd>{detail.inquiry.timing || 'Not provided'}</dd>
                        </div>
                        <div>
                          <dt>Budget</dt>
                          <dd>{detail.inquiry.budget || 'Not provided'}</dd>
                        </div>
                        <div>
                          <dt>Source</dt>
                          <dd>
                            {detail.inquiry.source === 'workshop'
                              ? 'Workshop'
                              : 'Website chat'}
                          </dd>
                        </div>
                        {detail.inquiry.workshopStart && (
                          <div>
                            <dt>Requested workshop</dt>
                            <dd>
                              {dateTime(
                                Date.parse(detail.inquiry.workshopStart),
                              )}
                            </dd>
                          </div>
                        )}
                        <div>
                          <dt>Last updated</dt>
                          <dd>{dateTime(detail.inquiry.updatedAt)}</dd>
                        </div>
                      </dl>
                    </TabsContent>
                    <TabsContent value="conversation" className="mt-3 min-w-0">
                      {detail.messages.length ? (
                        <>
                          <p className="inquiry-note">
                            A saved copy of the conversation up to submission.
                            Later messages aren’t included.
                          </p>
                          <dl className="inquiry-transcript">
                            {detail.messages.map((message, index) => (
                              <div key={index}>
                                <dt>
                                  {message.role === 'user'
                                    ? detail.inquiry.name
                                    : 'Quantum Digital assistant'}
                                </dt>
                                <dd>{message.text}</dd>
                              </div>
                            ))}
                          </dl>
                        </>
                      ) : (
                        <Empty>
                          <EmptyHeader>
                            <EmptyMedia variant="icon">
                              <MessageSquare />
                            </EmptyMedia>
                            <EmptyTitle>Conversation unavailable</EmptyTitle>
                            <EmptyDescription>
                              This older inquiry has no retained conversation.
                              The submitted project details are still available.
                            </EmptyDescription>
                          </EmptyHeader>
                        </Empty>
                      )}
                    </TabsContent>
                  </Tabs>
                </>
              )}
            </div>
          </div>
          {detail && <InquiryNotes inquiryId={id} />}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function InquiryNotes({ inquiryId }: { inquiryId: string }) {
  const [client] = useState(() => new QueryClient())
  return (
    <QueryClientProvider client={client}>
      <InquiryMessageThread inquiryId={inquiryId} />
    </QueryClientProvider>
  )
}

function InquiryMessageThread({ inquiryId }: { inquiryId: string }) {
  const [sent, setSent] = useState<InquiryDetail['notes']>([])
  const {
    data,
    isPending,
    isError,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
    hasNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['inquiry-messages', inquiryId],
    queryFn: ({ pageParam }) =>
      loadInquiryMessages({ data: { inquiryId, cursor: pageParam } }),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => (page.isDone ? undefined : page.continueCursor),
    refetchOnWindowFocus: false,
    retry: false,
  })
  const notes = [
    ...new Map(
      [...sent, ...(data?.pages.flatMap((page) => page.page) ?? [])].map(
        (note) => [note._id, note] as const,
      ),
    ).values(),
  ]
  const viewport = useRef<HTMLDivElement>(null)
  async function loadOlder() {
    if (hasNextPage && !isFetching)
      await fetchNextPage({ cancelRefetch: false })
  }

  const [text, setText] = useState('')
  const [aiEnabled, setAiEnabled] = useState(false)
  const postLabel = aiEnabled ? 'Post with AI assistance' : 'Save note'
  const [pending, setPending] = useState<{
    kind: 'note' | 'ai'
    text: string
    startedAt: number
  } | null>(null)
  const [error, setError] = useState('')
  const optimisticNote = pending?.text
    ? [
        {
          id: 'pending-note',
          time: pending.startedAt,
          role: 'owner' as const,
          text: pending.text,
          saving: true,
        },
      ]
    : []
  const displayedNotes = [
    ...optimisticNote,
    ...notes.map((note) => ({
      id: note._id,
      time: note._creationTime,
      role: note.role,
      text: note.text,
      saving: false,
    })),
  ]

  async function send(kind: 'note' | 'ai') {
    const message = text.trim()
    if (pending || (kind === 'note' && !message)) return
    setPending({ kind, text: message, startedAt: Date.now() })
    setText('')
    setError('')
    viewport.current?.scrollTo({ top: 0 })
    try {
      const updated =
        kind === 'note'
          ? [await sendInquiryMessage({ data: { inquiryId, text: message } })]
          : await assistWithInquiry({ data: { inquiryId, prompt: message } })
      // The mutation returns a fresh batch in chronological order.
      // eslint-disable-next-line unicorn/no-array-reverse
      const newest = updated.reverse()
      setSent((current) => [...newest, ...current])
    } catch {
      setText(text)
      setError(
        kind === 'ai'
          ? 'AI assistance is unavailable. Try again.'
          : 'The note couldn’t be saved.',
      )
    } finally {
      setPending(null)
    }
  }
  return (
    <aside className="inquiry-notes" aria-labelledby="inquiry-notes-heading">
      <h3
        id="inquiry-notes-heading"
        className="inquiry-label inquiry-label--notes"
      >
        <MessageSquare size={16} aria-hidden="true" />
        Internal messages
      </h3>
      <form
        className="inquiry-note-composer"
        onSubmit={(event) => {
          event.preventDefault()
          void send(aiEnabled ? 'ai' : 'note')
        }}
      >
        <label className="sr-only" htmlFor="inquiry-note">
          Internal message
        </label>
        <textarea
          id="inquiry-note"
          rows={3}
          maxLength={4000}
          value={text}
          disabled={Boolean(pending)}
          placeholder={
            aiEnabled ? 'Ask AI for help…' : 'Write an internal note…'
          }
          aria-keyshortcuts="Control+Enter Meta+Enter Control+Shift+Enter Meta+Shift+Enter"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
            const modifier = event.ctrlKey || event.metaKey
            if (event.shiftKey) {
              if (modifier) {
                event.preventDefault()
                if (!event.repeat) setAiEnabled((enabled) => !enabled)
              }
              return
            }
            event.preventDefault()
            void send(modifier || aiEnabled ? 'ai' : 'note')
          }}
        />
        {error && <p role="alert">{error}</p>}
        <div className="inquiry-note-actions">
          <Button
            size="icon"
            type="button"
            variant="ghost"
            className="inquiry-assist-button"
            aria-label="AI assistance"
            aria-pressed={aiEnabled}
            title="Toggle AI assistance (Ctrl+Shift+Enter or ⌘+Shift+Enter)"
            disabled={Boolean(pending)}
            onClick={() => setAiEnabled((enabled) => !enabled)}
          >
            <Sparkles aria-hidden="true" />
          </Button>
          <Button
            size="icon"
            type="submit"
            aria-label={postLabel}
            title={postLabel}
            disabled={Boolean(pending) || (!aiEnabled && !text.trim())}
          >
            {pending ? (
              <LoaderCircle
                className="animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <Play aria-hidden="true" />
            )}
          </Button>
        </div>
      </form>
      <div
        ref={viewport}
        className="inquiry-notes-thread"
        role="region"
        aria-label="Message history"
        tabIndex={0}
        onScroll={(event) => {
          const scroller = event.currentTarget
          if (
            !isFetchNextPageError &&
            scroller.scrollHeight -
              scroller.scrollTop -
              scroller.clientHeight <=
              72
          )
            void loadOlder()
        }}
      >
        <div aria-live="polite">
          {pending?.kind === 'ai' && (
            <article data-note-role="assistant">
              <span className="inquiry-note-avatar" aria-hidden="true">
                <Bot size={16} />
              </span>
              <div className="inquiry-note-message" role="status">
                <strong className="inquiry-label">AI assistant</strong>
                <p className="inquiry-note-loading">
                  <LoaderCircle
                    size={14}
                    className="animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />{' '}
                  Thinking…
                </p>
              </div>
            </article>
          )}
          {displayedNotes.map((note) => (
            <article key={note.id} data-note-role={note.role}>
              <span className="inquiry-note-avatar" aria-hidden="true">
                {note.role === 'assistant' ? (
                  <Bot size={16} />
                ) : (
                  <UserRound size={16} />
                )}
              </span>
              <div className="inquiry-note-message">
                <div className="inquiry-note-meta">
                  <strong className="inquiry-label">
                    {note.role === 'assistant' ? 'AI assistant' : 'You'}
                  </strong>
                  {note.saving ? (
                    <span>Saving…</span>
                  ) : (
                    <time dateTime={new Date(note.time).toISOString()}>
                      {dateTime(note.time)}
                    </time>
                  )}
                </div>
                <p>{note.text}</p>
              </div>
            </article>
          ))}
          {isPending ? (
            <p
              className="inbox-column-empty inquiry-note-loading"
              role="status"
            >
              <LoaderCircle
                size={16}
                className="animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
              Loading messages…
            </p>
          ) : isError && !data ? (
            <Button size="sm" variant="outline" onClick={() => void refetch()}>
              Retry messages
            </Button>
          ) : !displayedNotes.length && !pending ? (
            <p className="inbox-column-empty">
              Add a private note or ask AI for help with this inquiry.
            </p>
          ) : null}
        </div>
        {hasNextPage && (
          <Button
            size="sm"
            variant="ghost"
            disabled={isFetching}
            onClick={() => void loadOlder()}
          >
            {isFetchingNextPage && (
              <LoaderCircle
                className="animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            )}
            {isFetchNextPageError
              ? 'Retry older messages'
              : isFetchingNextPage
                ? 'Loading older messages…'
                : 'Load older messages'}
          </Button>
        )}
      </div>
    </aside>
  )
}
