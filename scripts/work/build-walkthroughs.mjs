/** Original reconstructed diagrams with synthetic values, not product captures. */
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '../..')
function label(x, y, value, size = 48, color = '#F7FBFF') {
  return `<text x="${x}" y="${y}" font-family="Inter,Arial,sans-serif" font-size="${size}" fill="${color}">${value}</text>`
}
function field(y, name, value) {
  return `<rect x="160" y="${y}" width="760" height="136" rx="24" fill="#0A2038"/>${label(194, y + 48, name, 38, '#8FA8BA')}${label(194, y + 103, value, 48)}`
}
function diagram(title, content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080"><rect width="1080" height="1080" rx="32" fill="#07182B"/>${label(72, 82, 'RECONSTRUCTED WORKFLOW', 34, '#F5B85B')}${label(72, 164, title, 60)}${content}${label(72, 1020, 'Synthetic details · illustrative interface', 34, '#8FA8BA')}</svg>\n`
}
// Each illustration uses a fixed artboard so the thumbnail and full-size view match.
const ink = '#F7FBFF'
const muted = '#A2BDCF'
const blue = '#39C5F6'
const gold = '#F5B85B'
const line = '#21445F'
const surface = '#0A2038'

function text(
  x,
  y,
  value,
  size = 44,
  fill = ink,
  weight = 400,
  anchor = 'start',
) {
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${value}</text>`
}

function box(x, y, width, height, fill = surface, radius = 24) {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${fill}"/>`
}

const symbols = {
  mic: 'M8 5a4 4 0 0 1 8 0v7a4 4 0 0 1-8 0ZM4 11a8 8 0 0 0 16 0M12 19v4',
  person:
    'M17 7a5 5 0 1 1-10 0a5 5 0 1 1 10 0M3 22v-2a6 6 0 0 1 6-6h6a6 6 0 0 1 6 6v2',
  family:
    'M13 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M17 4a4 4 0 0 1 0 8M18 15q4 1 4 6',
  check: 'M4 12l5 5L20 6',
  chat: 'M5 3h14q3 0 3 3v10q0 3-3 3H9l-7 4V6q0-3 3-3ZM7 9h10M7 13h6',
  edit: 'M3 21l1-5L18 2l4 4L8 20ZM15 5l4 4',
  arrow: 'M3 12h18m-8-8 8 8-8 8',
  bag: 'M4 7h16l1 14H3ZM8 9V6a4 4 0 0 1 8 0v3',
  clock: 'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 6v6l4 2',
  calendar: 'M3 5h18v16H3ZM3 10h18M8 2v5M16 2v5',
  tag: 'M3 3h10l9 9-10 10-9-9ZM8 8h.1',
  file: 'M5 2h9l5 5v15H5ZM14 2v6h5M9 13h6M9 17h4',
  tools:
    'M14 4a6 6 0 0 0-3 7L2 20l2 2 9-9a6 6 0 0 0 8-7l-4 4-3-3 4-4q-2-1-4 1Z',
  overview: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
}
function icon(name, x, y, color = blue, size = 52) {
  return `<path transform="translate(${x} ${y}) scale(${size / 24})" d="${symbols[name]}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
}

function walkthrough(topic, title, content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080" font-family="Inter, Arial, sans-serif">
  <title>${title} — reconstructed workflow with synthetic details</title>
  ${box(0, 0, 1080, 1080, '#04111F', 30)}
  ${box(60, 69, 18, 18, gold, 9)}
  ${text(100, 91, topic, 36, blue, 600)}
  ${text(60, 188, title, 68, ink, 600)}
  ${content.trim()}
  ${text(540, 1020, 'Reconstructed workflow · Synthetic details', 34, muted, 400, 'middle')}
</svg>\n`
}

function row(y, symbol, name, value) {
  return `${icon(symbol, 92, y - 41)}
    ${text(174, y, name, 39, muted)}
    ${text(982, y, value, 42, ink, 600, 'end')}`
}
function action(y, title, symbol) {
  return `${box(60, y, 960, 106, gold, 22)}
    ${text(100, y + 68, title, 44, '#030812', 600)}
    ${icon(symbol, 925, y + 25, '#030812', 56)}`
}
function roles(entries, note) {
  return `<path d="M133 326V695" stroke="${line}" stroke-width="5"/>
    ${entries
      .map(([symbol, name, detail], i) => {
        const y = 247 + i * 182
        return `${box(60, y, 960, 156)}
        ${box(84, y + 29, 98, 98, '#103552', 49)}
        ${icon(symbol, 107, y + 52)}
        ${text(218, y + 64, name, 43, ink, 600)}
        ${text(218, y + 119, detail, 40, muted)}`
      })
      .join('\n')}
    ${box(60, 817, 960, 133, '#102B40')}
    ${icon('chat', 108, 855, gold)}
    ${text(204, 899, note, 40, ink, 500)}`
}
const waveform = [
  22, 44, 68, 35, 86, 114, 52, 36, 64, 92, 42, 18, 28, 66, 106, 82, 38, 56, 94,
  68, 32, 18, 46, 74, 40, 22, 32, 54, 24,
]
  .map((height, i) =>
    box(
      218 + i * 26,
      335 - height / 2,
      12,
      height,
      i < 21 ? blue : '#33617C',
      6,
    ),
  )
  .join('')

const requestReview = walkthrough(
  'Care coordination',
  'Review a voice request',
  `
  ${box(60, 242, 960, 282)}
  ${icon('mic', 106, 302, gold, 64)}
  ${waveform}
  ${text(100, 432, '“Help me shop tomorrow at nine', 46)}
  ${text(100, 490, 'for an hour.”', 46)}
  ${row(606, 'bag', 'Task', 'Shopping')}
  ${row(701, 'calendar', 'When', 'Tomorrow, 09:00')}
  ${row(796, 'clock', 'Duration', '1 hour')}
  ${action(852, 'Confirm request', 'check')}`,
)

const sharedRequest = walkthrough(
  'Care coordination',
  'A shared request',
  roles(
    [
      ['person', 'Senior', 'Requests help with shopping'],
      ['family', 'Family', 'Has permission to view the request'],
      ['check', 'Helper', 'Accepts the shopping request'],
    ],
    'One conversation for this request',
  ),
)

const documentReview = walkthrough(
  'Bookkeeping',
  'From receipt to record',
  `
  ${box(60, 242, 960, 348)}
  <path d="M385 590V294h310v296" fill="#CCE9FA"/>
  ${box(425, 336, 138, 19, '#17334A', 5)}
  ${box(425, 384, 225, 11, '#7F9EB2', 4)}
  ${box(425, 419, 178, 11, '#7F9EB2', 4)}
  ${text(653, 541, '€35.40', 52, '#07182B', 700, 'end')}
  <path d="M292 370v-62h62m372 0h62v62M292 470v62h62m372 0h62v-62" stroke="${blue}" stroke-width="8" fill="none" stroke-linecap="round"/>
  ${box(256, 452, 568, 6, blue, 3)}
  ${text(60, 670, 'Extracted details', 44, ink, 600)}
  ${row(756, 'file', 'Document', 'Receipt')}
  ${row(848, 'bag', 'Supplier', 'Example supplier')}
  ${row(940, 'tag', 'Total', 'EUR 35.40')}`,
)

const category = walkthrough(
  'Bookkeeping',
  'Review an expense',
  `
  ${box(60, 242, 960, 310)}
  ${icon('file', 106, 302, blue, 58)}
  ${text(192, 348, 'Example supplier', 44, muted)}
  ${text(104, 482, 'EUR 35.40', 88, ink, 600)}
  ${text(60, 646, 'Suggested category', 41, muted)}
  ${box(60, 683, 960, 122, '#103552')}
  ${icon('tag', 100, 718)}
  ${text(188, 761, 'Office supplies', 48, ink, 600)}
  ${icon('edit', 930, 720, muted, 46)}
  ${action(852, 'Continue', 'arrow')}`,
)

const job = walkthrough(
  'Service operations',
  'One repair, three roles',
  roles(
    [
      ['mic', 'Client', 'Reviews the voice request'],
      ['tools', 'Worker', 'Accepts the job and starts work'],
      ['overview', 'Manager', 'Checks progress on the repair'],
    ],
    'Messages stay with the job',
  ),
)

const reply = walkthrough(
  'Service operations',
  'Review before sending',
  `
  ${box(60, 242, 960, 270)}
  ${text(104, 318, 'Job summary', 46, ink, 600)}
  ${text(104, 390, 'The repair is in progress.', 44)}
  ${text(104, 466, 'Pending', 36, muted)}
  ${icon('arrow', 292, 434, muted, 38)}
  ${text(366, 466, 'Streaming', 36, muted)}
  ${icon('arrow', 582, 434, muted, 38)}
  ${icon('check', 678, 430, blue, 44)}
  ${text(740, 466, 'Done', 36, blue, 600)}
  ${box(60, 548, 960, 258)}
  ${icon('edit', 104, 593, blue, 48)}
  ${text(176, 635, 'Editable reply', 44, ink, 600)}
  ${text(104, 710, 'I’ll send an update once I’ve', 44)}
  ${text(104, 766, 'checked the repair.', 44)}
  ${action(852, 'Send reply', 'arrow')}`,
)

const views = [
  ['care', 'request-review.svg', requestReview],
  ['care', 'shared-request.svg', sharedRequest],
  ['accounting', 'document-review.svg', documentReview],
  ['accounting', 'expense-category.svg', category],
  ['services', 'job-coordination.svg', job],
  ['services', 'summary-reply.svg', reply],
]
views.push(
  [
    'research',
    'shortlist-review.svg',
    diagram(
      'A shortlist to inspect.',
      `${field(246, 'EXAMPLE NORTH · OPPORTUNITY A', 'Ready for review')}${field(422, 'EXAMPLE EAST · OPPORTUNITY B', 'Eligibility needs verification')}${field(598, 'EXAMPLE WEST · OPPORTUNITY C', 'Duplicate · already imported')}${label(160, 837, 'Select candidates before import.', 42, '#CCE9FA')}${label(160, 903, 'Unselected records stay in discovery.', 38, '#8FA8BA')}`,
    ),
  ],
  [
    'research',
    'pipeline-draft.svg',
    diagram(
      'Evidence before outreach.',
      `${field(246, 'VERIFICATION', 'Source checked · example state')}${field(422, 'ILLUSTRATIVE RELEVANCE SCORE', '82 / 100 · inspect the reasons')}${field(598, 'OUTREACH DRAFT', 'Editable · awaiting your review')}${label(160, 837, 'Track the next step in the pipeline.', 42, '#CCE9FA')}${label(160, 903, 'No automatic sending or applying.', 38, '#8FA8BA')}`,
    ),
  ],
)
for (const [theme, name, svg] of views) {
  const directory = resolve(root, 'public/work', theme)
  await mkdir(directory, { recursive: true })
  await writeFile(resolve(directory, name), svg)
}
console.log('Original synthetic walkthrough diagrams created.')
