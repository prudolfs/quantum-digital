import { scenario, show } from './scenario'
import {
  bars,
  flow,
  lanes,
  blue,
  gold,
  mint,
  violet,
  muted,
  label,
  line,
} from './figures'

export function fuse(offset: number, depth: number) {
  const rankings = [
    ['errors', 'pagination'],
    ['pagination', 'overview', 'errors'],
  ]
  const sums = new Map<string, number>()
  for (const list of rankings)
    list
      .slice(0, depth)
      .forEach((id, i) =>
        sums.set(id, (sums.get(id) ?? 0) + 1 / (offset + i + 1)),
      )
  // oxlint-disable-next-line unicorn/no-array-sort -- ES2022, sorting a fresh copy.
  return [...sums].sort(([a, x], [b, y]) => y - x || a.localeCompare(b))
}
export const Fusion = scenario({
  title: 'Can a second-place result beat a first-place result?',
  hint: 'Use the two authorized rankings in the code. Lexical puts errors first, semantic puts pagination first. Vary how many entries each search contributes. Each vote adds 1 / (offset + rank).',
  ranges: [
    ['Depth per list', 1, 3, 3],
    ['Offset', 0, 60, 60],
  ],
  render: ([depth, offset]) => {
    const ranked = fuse(offset, depth)
    return show(
      bars(
        ranked.map(([id, n], i) => [id, +n.toFixed(5), i ? blue : mint]),
        ranked[0][1],
      ),
      ranked[0][1] === ranked[1][1]
        ? 'Equal votes. The alphabetical tie-break puts errors first.'
        : 'Pagination receives two strong votes. The leading bar is scaled to its combined score.',
    )
  },
})
const source = 'Page cursors expire after 15 minutes.'
export const Citation = scenario({
  title: 'Would this quotation pass the resolver?',
  hint: 'The supplied pagination passage reads “Page cursors expire after 15 minutes.” Edit the quote, copy only a few words, or change the source ID. Matching is case-sensitive.',
  field: ['Quoted text', '15 minutes'],
  choices: [['Source ID', 'pagination', 'missing']],
  render: (_values, [absent], quote) => {
    const match = !!quote.trim() && source.includes(quote)
    return show(
      flow([
        ['Source', absent ? 'Missing' : 'Found', absent ? gold : mint],
        [
          'Span',
          absent ? 'Skip' : match ? 'Exact' : 'Miss',
          !absent && match ? mint : muted,
        ],
        [
          'Link',
          !absent && match ? 'Resolve' : 'Reject',
          !absent && match ? blue : gold,
        ],
      ]),
      absent
        ? 'This ID was never supplied. Reject the citation.'
        : match
          ? 'The quote occurs in the source. Check whether it supports the claim before using it.'
          : 'A paraphrase or an empty string cannot pass this exact-span check.',
    )
  },
})

export const Admission = scenario({
  title: 'Which calls finish before the batch expires?',
  hint: 'Three calls arrive together. Each needs 10 ms after a worker picks it up. Change worker count and the shared deadline. Amber jobs miss the cutoff. The task group cancels outstanding work.',
  ranges: [
    ['Workers', 1, 3, 2],
    ['Deadline (ms)', 1, 35, 16],
  ],
  render: ([workers, deadline]) => {
    const finished = Math.min(3, workers * Math.floor(deadline / 10))
    return show(
      lanes(
        ['cursor', 'error', 'limit'].map((name, i) => {
          const start = 10 * Math.floor(i / workers)
          return [name, start, start + 10, i < finished ? mint : gold]
        }),
        36,
        deadline,
      ),
      finished === 3
        ? 'All calls finished. The batch returns results in input order.'
        : finished +
            ' of 3 ready by the cutoff. The batch times out and returns no list.',
    )
  },
})

export const Window = scenario({
  title: 'Which messages belong in the next prompt?',
  hint: 'A saved thread contains two user turns, a tool call and its reply, and an assistant answer. Keep the newest messages. Compare a hard cutoff with keeping the tool pair together within the same budget.',
  ranges: [['Message slots', 1, 5, 2]],
  choices: [['Trim', 'By count', 'Keep pairs']],
  render: ([n, pairs]) => {
    const broken = n === 2
    const kept = broken && pairs ? 1 : n
    return show(
      <>
        {['User', 'User', 'Call', 'Tool', 'AI'].map((id, i) => (
          <g key={i} transform={`translate(${72 + i * 104} 121)`}>
            <rect
              x={-46}
              y={-45}
              width="92"
              height="90"
              rx="8"
              fill={i < 5 - kept ? muted : broken && i === 3 ? gold : mint}
              opacity={i < 5 - kept ? 0.1 : 0.4}
            />
            {label(0, 0, id, i < 5 - kept ? muted : mint)}
          </g>
        ))}
        {line(280, 60, 384, 60, violet, 3)}
        {label(332, 36, 'Pair', violet)}
        {label(280, 208, kept + ' sent · 5 saved')}
      </>,
      broken
        ? pairs
          ? 'One slot stays unused. The tool result is omitted with its call.'
          : 'The tool result has lost its call. Try keeping pairs together.'
        : 'The prompt contains no orphan tool response. Trimming leaves the saved thread intact.',
    )
  },
})

export function traceMetrics(question: string) {
  return {
    question_characters: Array.from(question).length,
    route: question.startsWith('STOCK ') ? 'inventory' : 'help',
  }
}
export const Redaction = scenario({
  title: 'What crosses the trace boundary?',
  hint: 'Try STOCK A-100 or a short sample question. Compare the caller’s response with the allowlisted trace. Use fictional text. This runs locally and uploads nothing.',
  field: ['Sample question', 'STOCK A-100'],
  choices: [['Inspect', 'Trace', 'Caller']],
  render: (_values, [caller], question) => {
    const metrics = traceMetrics(question)
    return show(
      flow([
        ['Input', caller ? 'Text' : metrics.question_characters, blue],
        ['Route', metrics.route, violet],
        ['Echo', caller ? 'Yes' : 'No', caller ? gold : mint],
      ]),
      caller
        ? 'The caller receives the original question and the route.'
        : 'The trace contains the character count and route. The question itself stays out.',
    )
  },
})
