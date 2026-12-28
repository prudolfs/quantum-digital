import { scenario, show } from './scenario'
import {
  flow,
  lanes,
  bars,
  label,
  line,
  series,
  blue,
  gold,
  mint,
  violet,
  muted,
  type Span,
} from './figures'
import { z } from 'zod'

export const route = z.strictObject({
  destination: z.enum(['documentation', 'human_review']),
  topic: z.string().trim().min(1).max(80),
})
export const ticket = z.strictObject({
  category: z.enum(['account', 'billing', 'technical', 'other']),
  priority: z.number().int().min(1).max(5),
  summary: z.string().min(1).max(160),
})
function validate(schema: typeof ticket | typeof route, text: string) {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return show(
      flow([
        ['Output', 'Text', blue],
        ['JSON', 'Error', gold],
        ['Schema', '—', muted],
      ]),
      'Parsing failed. Check the quotes and braces.',
    )
  }
  const result = schema.safeParse(raw)
  const issue = result.error?.issues[0]
  const field = issue?.path[0]
  return show(
    flow([
      ['Output', 'Text', blue],
      ['JSON', 'Valid'],
      ['Schema', issue ? 'Reject' : 'Pass', issue ? gold : mint],
    ]),
    issue
      ? field
        ? 'Check the ' + String(field) + ' field against its contract.'
        : 'Remove undeclared keys or supply the required object.'
      : 'The response matches the schema. Its content still needs a separate quality check.',
  )
}
export const Contract = scenario({
  title: 'Can valid JSON fail the router?',
  hint: 'Edit a local routing fixture. Use documentation or human_review and a nonempty topic of up to 80 characters. Try adding a third field.',
  field: ['Model output', '{"destination":"support","topic":"cursor"}'],
  render: (_, __, text) => validate(route, text),
})
export const Routing = scenario({
  title: 'Which requests need the slower model?',
  hint: 'Twelve simulated tasks increase in difficulty from left to right. The fast model takes 100 ms and handles levels 1–7. The slow model takes 500 ms and handles all twelve. Amber marks mistakes.',
  ranges: [['Fast route through level', 0, 12, 9]],
  render: ([n]) =>
    show(
      <>
        {series(12, (i) => (
          <g key={i}>
            <rect
              x={22 + i * 43}
              y={191 - (i + 1) * 13}
              width="32"
              height={(i + 1) * 13}
              fill={i >= n ? blue : i < 7 ? mint : gold}
              rx="4"
            />
            {label(38 + i * 43, 217, String(i + 1))}
          </g>
        ))}
        {line(16 + 43 * n, 20, 16 + 43 * n, 195, violet, 4, true)}
      </>,
      12 -
        Math.max(n - 7, 0) +
        ' of 12 correct. Average latency ' +
        Math.round((n * 100 + (12 - n) * 500) / 12) +
        ' ms. ' +
        (n > 7
          ? 'Lower the threshold to catch harder tasks.'
          : 'All tasks are handled.'),
    ),
})
export const Evidence = scenario({
  title: 'Which claim loses its citation first?',
  hint: 'Pack two ranked sources into a simulated evidence budget. A explains the 15-minute limit and B defines CURSOR_EXPIRED. Each block needs 40 tokens including metadata. Partial blocks are skipped.',
  ranges: [['Available tokens', 0, 120, 64]],
  choices: [['First source', 'A', 'B']],
  render: ([budget], [reverse]) => {
    const n = Math.min(2, Math.floor(budget / 40))
    return show(
      <>
        {[0, 1].map((i) => (
          <g key={i}>
            <rect
              x={42 + i * 156}
              y="67"
              width="146"
              height="106"
              rx="8"
              fill={i < n ? mint : muted}
              opacity={i < n ? 0.36 : 0.12}
            />
            {label(
              115 + i * 156,
              121,
              i === reverse ? 'A 15m' : 'B Err',
              i < n ? mint : muted,
            )}
          </g>
        ))}
        {line(38, 195, 510, 195)}
        {line(38 + budget * 3.9, 37, 38 + budget * 3.9, 204, gold, 4)}
      </>,
      n === 2
        ? 'Both claims have a source. The answer can explain the error after 16 minutes.'
        : n === 0
          ? 'Neither source fits. Abstain.'
          : reverse
            ? 'Only the error definition is supported. The time limit is missing.'
            : 'Only the time limit is supported. The error definition is missing.',
    )
  },
})
export const Write = scenario({
  title: 'Can a retry save the same draft twice?',
  hint: 'Approve or reject one simulated draft. Retry the identical operation with a stable key or a fresh key per attempt. Count committed rows.',
  ranges: [['Attempts', 1, 5, 3]],
  choices: [
    ['Decision', 'Approve', 'Reject'],
    ['Request key', 'Stable', 'New key'],
  ],
  render: ([n], [reject, fresh]) => {
    const count = reject ? 0 : fresh ? n : 1
    return show(
      flow([
        ['Calls', n, blue],
        ['Allowed', reject ? 0 : n, violet],
        ['Rows', count, count > 1 ? gold : mint],
      ]),
      reject
        ? 'No write was authorized.'
        : count > 1
          ? 'Each new key looks like a different operation. Duplicate rows were saved.'
          : 'Every retry resolves to one committed row.',
    )
  },
})
export function attempts(latency: number, deadline: number) {
  const rows: Span[] = []
  let start = 0,
    success = false
  for (let i = 0; i < 3 && start < deadline; i++) {
    const end = Math.min(start + latency, start + 2000, deadline)
    success = end - start === latency
    rows.push(['Try ' + (i + 1), start, end, success ? mint : gold])
    if (success) break
    start = end + [50, 100, 0][i]
  }
  return { rows, success }
}
export const Retry = scenario({
  title: 'Can another attempt fit the deadline?',
  hint: 'Each simulated call has a two-second timeout. Hold provider latency fixed across retries and use backoffs of 50 and 100 ms. The amber line marks the overall deadline.',
  ranges: [
    ['Latency (ms)', 100, 3000, 2400],
    ['Deadline (ms)', 500, 6500, 4500],
  ],
  render: ([d, b]) => {
    const { rows, success } = attempts(d, b)
    return show(
      lanes(rows, 6500, b),
      rows.length +
        ' attempt(s). ' +
        (success
          ? 'The response arrived before timeout.'
          : 'No response completed. Increasing attempts cannot fix a consistently slow call.'),
    )
  },
})
export const Delivery = scenario({
  title: 'When does the first useful output arrive?',
  hint: 'Simulate a scoped cache hit, then force a miss. On a miss the provider streams a reply or times out and falls back to a documentation link.',
  choices: [
    ['Cache', 'Hit', 'Miss'],
    ['Provider', 'Online', 'Down'],
  ],
  render: (_, [miss, down]) => {
    const spans: Span[] = [['Lookup', 0, 50, blue]]
    if (miss)
      spans.push(
        ['Provider', 50, down ? 900 : 350, down ? gold : violet],
        down ? ['Fallback', 900, 950, mint] : ['Stream', 350, 750, mint],
      )
    return show(
      lanes(spans, 1000),
      !miss
        ? 'Cached reply at 50 ms. The provider was never called.'
        : down
          ? 'Degraded response at 950 ms. Show the link and label the outage.'
          : 'First token at 350 ms. The final completion event arrives at 750 ms.',
    )
  },
})
export const Evaluation = scenario({
  title: 'Which cases regress when the threshold moves?',
  hint: 'Each bar is a fixed routing case. Accept scores at or above the threshold. Amber means false positives, violet means missed positives and teal means correct.',
  ranges: [['Threshold (%)', 0, 100, 70]],
  render: ([cut]) => {
    const scores = [92, 83, 67, 48, 90, 52, 30, 20, 91, 60, 55, 41],
      truth = [1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0]
    const differences = scores.map((n, i) => Number(n >= cut) - truth[i])
    const fp = differences.filter((d) => d > 0).length,
      fn = differences.filter((d) => d < 0).length
    return show(
      <>
        {scores.map((v, i) => (
          <g key={i}>
            <rect
              x={16 + i * 44}
              y={178 - v * 1.5}
              width="34"
              height={v * 1.5}
              fill={
                differences[i] > 0 ? gold : differences[i] < 0 ? violet : mint
              }
              rx="5"
            />
            {label(33 + i * 44, 207, String(v))}
          </g>
        ))}
        {line(14, 178 - cut * 1.5, 546, 178 - cut * 1.5, blue, 3, true)}
      </>,
      12 -
        fp -
        fn +
        ' of 12 correct. ' +
        fp +
        ' false positive(s) and ' +
        fn +
        ' missed positive(s).',
    )
  },
})
export const Canary = scenario({
  title: 'Can a bad canary hide in the average?',
  hint: 'The stable version fails 1% of requests and the canary fails 9%. Change traffic share and inspect the simulated trace policy. Roll back if the combined error rate exceeds 3%.',
  ranges: [['Canary share (%)', 0, 100, 10]],
  choices: [['Trace fields', 'Allowlist', 'Raw input']],
  render: ([n], [raw]) => {
    const total = 1 + 0.08 * n
    return show(
      bars(
        [
          ['Stable', 1, blue],
          ['Canary', 9, gold],
          ['Combined', Number(total.toFixed(2)), total > 3 ? gold : mint],
        ],
        10,
        '%',
      ),
      (total > 3 ? 'Roll back. ' : 'Within budget. ') +
        (raw
          ? 'Privacy check failed. The trace contains a raw prompt.'
          : 'Trace stores version, timing and outcome only.'),
    )
  },
})

export const Messages = scenario({
  title: 'Which message completes the tool call?',
  hint: 'The assistant requests stock with call ID 7. Insert a simulated tool response. A matching ID lets the next model turn reference the observation.',
  choices: [['Tool reply', 'Missing', 'ID 7', 'ID 8']],
  render: (_, [reply]) =>
    show(
      flow([
        ['User', 'Stock', blue],
        ['AI', 'Call 7', violet],
        ['Tool', ['—', 'ID 7', 'ID 8'][reply], reply === 1 ? mint : gold],
        ['AI', reply === 1 ? 'Ready' : 'Wait', reply === 1 ? mint : muted],
      ]),
      [
        'The tool call still needs a response.',
        'ID 7 matches. The assistant can use the tool result.',
        'ID 8 belongs to another call. Do not continue with this history.',
      ][reply],
    ),
})
export const Ticket = scenario({
  title: 'Can the pipeline trust this ticket?',
  hint: 'Edit the extracted ticket. Priority must be an integer from 1 to 5. Try account, billing, technical or other for category. The summary must contain 1–160 characters.',
  field: [
    'Extracted object',
    '{"category":"billing","priority":8,"summary":"Refund"}',
  ],
  render: (_, __, text) => validate(ticket, text),
})
export const Tool = scenario({
  title: 'Can the same SKU produce two answers?',
  hint: 'Change the argument and the trusted tenant separately. Look up A-100 or A-200 in a fixed local inventory. The model supplies only the SKU.',
  field: ['SKU', 'A-100'],
  choices: [['Tenant', 'North', 'South']],
  render: (_, [south], sku) => {
    const valid = /^A-[0-9]{3}$/.test(sku)
    const count =
      sku === 'A-100' ? (south ? 8 : 3) : sku === 'A-200' && south ? 12 : 0
    return show(
      flow([
        ['Input', valid ? 'Valid' : 'Reject', valid ? mint : gold],
        ['Scope', south ? 'South' : 'North', blue],
        ['Stock', count || '—', count ? mint : muted],
      ]),
      !valid
        ? 'Expected A followed by a hyphen and three digits.'
        : count
          ? count + ' units available in this tenant.'
          : 'No matching stock record in this tenant.',
    )
  },
})
export const Threads = scenario({
  title: 'Does switching threads erase the conversation?',
  hint: 'Send a message to either thread. Each message and reply form a checkpoint. Inspect the active history as you move between threads.',
  actions: ['Send A', 'Send B'],
  choices: [['Inspect', 'Thread A', 'Thread B']],
  render: (_, [id], __, events) => {
    const n = events.filter((i) => i === id).length
    return show(
      flow([
        ['Thread', id ? 'B' : 'A', blue],
        ['Turns', n, violet],
        ['Messages', 2 * n],
      ]),
      n +
        ' checkpoint(s) in this thread. ' +
        (events.length - n) +
        ' belong to the other thread.',
    )
  },
})
export const Approval = scenario({
  title: 'Can the same approval resume twice?',
  hint: 'Pause a simulated graph before the side effect. Resume with a decision, then repeat. This fixture keeps the first decision and deduplicates writes by operation ID.',
  actions: ['Pause', 'Approve', 'Reject'],
  render: (_, __, ___, events) => {
    const at = events.indexOf(0),
      decision = at < 0 ? undefined : events.slice(at + 1).find((i) => i > 0)
    return show(
      flow([
        ['Graph', at < 0 ? 'Start' : 'Saved', blue],
        [
          'Review',
          decision === 1 ? 'Yes' : decision === 2 ? 'No' : 'Wait',
          gold,
        ],
        ['Writes', Number(decision === 1)],
      ]),
      at < 0
        ? 'Pause to create a checkpoint.'
        : !decision
          ? 'Checkpoint saved. Waiting for a decision.'
          : 'The checkpoint is complete. Further resumes cannot change the result.',
    )
  },
})
export const Sources = scenario({
  title: 'Which passage can the answer cite?',
  hint: 'Select a query and a tenant. This local retriever checks scope before matching the topic. The supplier discount belongs only to South.',
  choices: [
    ['Question', 'Return', 'Refund', 'Discount'],
    ['Tenant', 'North', 'South'],
  ],
  render: (_, [q, south]) => {
    const allowed = Boolean(south) === (q === 2)
    return show(
      flow([
        ['Scope', south ? 'South' : 'North', blue],
        ['Match', allowed ? '1' : '0', violet],
        ['Cite', allowed ? 'Yes' : 'No', allowed ? mint : gold],
      ]),
      allowed
        ? [
            'Return window is 30 days. Source · north:returns:1:0',
            'Refund goes to the original payment method. Source · north:refunds:1:0',
            'Supplier discount ends in 5 days. Source · south:supplier:1:0.',
          ][q]
        : 'No authorized match. Abstain instead of citing a different tenant.',
    )
  },
})
export const Stream = scenario({
  title: 'Which events survive cancellation?',
  hint: 'Simulate a stock lookup. The server emits start at 0 ms, stock after the lookup and completion 100 ms later. Cancellation at the amber line stops subsequent events.',
  ranges: [
    ['Lookup (ms)', 50, 800, 400],
    ['Cancel at (ms)', 10, 1000, 460],
  ],
  render: ([d, c]) => {
    const visible = [0, d, d + 100].filter((t) => t < c)
    return show(
      lanes(
        [
          ['Start', 0, 10, blue],
          ['Lookup', 0, Math.min(d, c), violet],
          ['Stock', d, d + 12],
          ['Final', d + 100, d + 112],
        ],
        1000,
        c,
      ),
      visible.length +
        ' events delivered. ' +
        (c > d + 100
          ? 'The stream completed normally.'
          : c > d
            ? 'Stock arrived, but the final event did not.'
            : 'Only the start event was sent.'),
    )
  },
})
export const Tests = scenario({
  title: 'Can the right number come from the wrong tool?',
  hint: 'The fixture expects lookup_stock for North, a matching call ID and three units. Keep the answer fixed and change the trace that produced it.',
  choices: [
    ['Call', 'Lookup', 'Skipped'],
    ['Result ID', 'Match', 'Mismatch'],
  ],
  render: (_, [skip, bad]) =>
    show(
      flow([
        ['Tool', skip ? 'None' : 'Called', skip ? gold : mint],
        ['ID', skip ? '—' : bad ? 'Fail' : 'Pass', bad ? gold : mint],
        ['Answer', '3 units'],
      ]),
      skip
        ? 'Fail. The expected lookup was never made.'
        : bad
          ? 'Fail. The result ID differs from the tool call.'
          : 'Pass. Both the trace and the returned quantity match.',
    ),
})
export const Spans = scenario({
  title: 'Which span controls response time?',
  hint: 'Simulate two parallel checks followed by generation. Sweep the retrieval delay. The parent span includes its children, so adding every duration double-counts work.',
  ranges: [
    ['Retrieval (ms)', 40, 720, 240],
    ['Model (ms)', 50, 500, 350],
  ],
  render: ([r, m]) => {
    const join = Math.max(280, r)
    return show(
      lanes(
        [
          ['Request', 0, join + m, blue],
          ['Search', 0, r, r >= 280 ? gold : muted],
          ['Policy', 0, 280, r <= 280 ? gold : muted],
          ['Model', join, join + m],
        ],
        1300,
      ),
      join +
        m +
        ' ms total. ' +
        (r > 280 ? 'Retrieval' : r === 280 ? 'Both checks' : 'Policy') +
        ' determines when generation starts.',
    )
  },
})
