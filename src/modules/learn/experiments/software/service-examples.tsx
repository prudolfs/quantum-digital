import { scenario, show } from './scenario'
import {
  type Span,
  flow,
  lanes,
  series,
  blue,
  gold,
  mint,
  violet,
  muted,
  label,
  line,
} from './figures'

export const Atomic = scenario({
  title: 'Does the first insert survive a duplicate?',
  hint: 'Step through two writes to an empty catalog. The second slug can repeat the first. Compare a single transaction with two separate commits. Only committed rows are visible to a new reader.',
  ranges: [['Writes attempted', 0, 2, 2]],
  choices: [
    ['Second slug', 'Duplicate', 'Unique'],
    ['Commit', 'Together', 'Separately'],
  ],
  render: ([n], [unique, separate]) => {
    const failed = n === 2 && !unique
    const committed = separate ? n - Number(failed) : n === 2 && !failed ? 2 : 0
    return show(
      flow([
        ['First', n ? 'Insert' : 'Wait', blue],
        [
          'Second',
          n < 2 ? 'Wait' : failed ? 'Error' : 'Insert',
          failed ? gold : blue,
        ],
        ['Visible', committed],
      ]),
      failed
        ? separate
          ? 'The first row was already committed. Rejecting the duplicate leaves one row.'
          : 'The duplicate rolls back both writes. The catalog stays empty.'
        : n === 2
          ? 'Both distinct slugs are committed.'
          : n && !separate
            ? 'The first row is pending until commit.'
            : 'A new reader sees ' + committed + ' committed rows.',
    )
  },
})

export const Upload = scenario({
  title: 'When should a large upload stop?',
  hint: 'Send 1 MiB chunks to a simulated endpoint. The receiver checks the limit as each chunk arrives. Compare retaining accepted chunks in memory with forwarding them to temporary storage one at a time.',
  ranges: [
    ['File (MiB)', 1, 24, 16],
    ['Limit (MiB)', 1, 24, 10],
  ],
  choices: [['Receiver', 'Buffer', 'Stream']],
  render: ([size, limit], [stream]) => {
    const accepted = Math.min(size, limit)
    return show(
      <>
        {series(24, (i) => (
          <g key={i}>
            <rect
              x={38 + i * 20}
              y="50"
              width="15"
              height="51"
              rx="3"
              fill={i >= size ? muted : i < limit ? mint : gold}
              opacity={i < size ? 1 : 0.16}
            />
            <rect
              x={38 + i * 20}
              y="138"
              width="15"
              height="51"
              rx="3"
              fill={i < (stream ? 1 : accepted) ? blue : muted}
              opacity={i < (stream ? 1 : accepted) ? 1 : 0.16}
            />
          </g>
        ))}
        {line(35 + 20 * limit, 35, 35 + 20 * limit, 115, gold, 3)}
        {label(280, 22, 'File · 1 MiB per tile')}
        {label(280, 219, 'Accepted data in memory')}
      </>,
      (size > limit
        ? '413 · Reject chunk ' + (limit + 1) + ' and discard partial data. '
        : 'Accepted. ') +
        (stream ? 1 : accepted) +
        ' MiB peak retained payload in this model.',
    )
  },
})

export function pageAfter(after: number, limit: number, deleted: number) {
  const rows = series(12, (i) => i + 1).filter(
    (id) => id > after && id !== deleted,
  )
  return { page: rows.slice(0, limit), extra: rows[limit] }
}
export const Cursor = scenario({
  title: 'Where should the next page start?',
  hint: 'The catalog has IDs 1 to 12. Delete ID 6 and move the cursor. Teal shows the returned items. An amber lookahead row signals another page. The cursor is the last returned ID.',
  ranges: [
    ['After ID', 0, 12, 3],
    ['Limit', 1, 6, 4],
  ],
  choices: [['ID 6', 'Deleted', 'Present']],
  render: ([after, limit], [present]) => {
    const { page, extra } = pageAfter(after, limit, present ? 0 : 6)
    return show(
      <>
        {series(12, (i) => {
          const id = i + 1,
            x = 48 + 42 * i,
            c = page.includes(id) ? mint : id === extra ? gold : muted
          return (
            <g key={id}>
              <rect
                x={x - 18}
                y="80"
                width="36"
                height="70"
                rx="6"
                fill={c}
                opacity={page.includes(id) || id === extra ? 0.36 : 0.1}
              />
              {label(x, 115, String(id), c)}
              {!present && id === 6 && line(x - 14, 142, x + 14, 88, gold, 3)}
            </g>
          )
        })}
        {line(27 + after * 42, 52, 27 + after * 42, 169, violet, 4)}
        {label(280, 204, 'after = ' + after, violet)}
      </>,
      page.length +
        ' rows returned. ' +
        (extra
          ? 'Set next_after to ' +
            page.at(-1) +
            '. Keep ' +
            extra +
            ' for the next page.'
          : 'No lookahead row. Return a null cursor.'),
    )
  },
})

export const Freshness = scenario({
  title: 'How long can an old value survive?',
  hint: 'A cache miss loads version 1 at second 0. The database changes at second 10. Slide the read through the expiry boundary or invalidate on commit. Each read is an independent trial.',
  ranges: [
    ['Read at (s)', 0, 40, 17],
    ['TTL (s)', 1, 40, 30],
  ],
  choices: [['On commit', 'Wait for TTL', 'Invalidate']],
  render: ([read, ttl], [evict]) => {
    const end = evict ? Math.min(ttl, 10) : ttl
    const rows: Span[] = [
      ['DB v2', 10, 40, mint],
      ['Cache v1', 0, end, violet],
    ]
    if (end > 10) rows.push(['Stale', 10, end, gold])
    return show(
      lanes(rows, 40, read, 's'),
      (read < end
        ? read >= 10
          ? 'Stale hit · v1.'
          : 'Fresh hit · v1.'
        : 'Miss · load v' + (read >= 10 ? 2 : 1) + '.') +
        ' Stale window lasts ' +
        Math.max(0, end - 10) +
        ' seconds.',
    )
  },
})
