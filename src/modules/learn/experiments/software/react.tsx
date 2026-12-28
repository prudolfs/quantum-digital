import { scenario, show } from './scenario'
import {
  flow,
  lanes,
  bars,
  cells,
  phone,
  label,
  line,
  series,
  blue,
  gold,
  mint,
  violet,
  muted,
  ink,
} from './figures'

export const Identity = scenario({
  title: 'Which row keeps the draft after a reorder?',
  hint: 'The first topic has a local note. Reverse the rows and switch between stable IDs and list positions. Follow the amber note through the commit.',
  choices: [
    ['Row key', 'Topic ID', 'Index'],
    ['Order', 'Original', 'Reverse'],
  ],
  render: (_, [index, reverse]) => {
    const names = ['Render', 'Effects', 'State']
    const target = reverse && !index ? 2 : 0
    return show(
      <>
        {['Before', 'After'].map((name, col) => (
          <g key={col}>
            {label(115 + 330 * col, 27, name)}
            {names.map((_name, i) => (
              <g
                key={i}
                transform={`translate(${115 + 330 * col} ${79 + i * 60})`}
              >
                <rect
                  x="-86"
                  y="-23"
                  width="172"
                  height="46"
                  rx="8"
                  fill={i === (col ? target : 0) ? gold : blue}
                  opacity=".22"
                />
                {label(
                  0,
                  0,
                  names[col && reverse ? 2 - i : i],
                  i === (col ? target : 0) ? gold : blue,
                )}
              </g>
            ))}
          </g>
        ))}
        {names.map((_name, i) => (
          <g key={i}>
            {line(
              207,
              79 + i * 60,
              353,
              79 + (reverse && !index ? 2 - i : i) * 60,
              i ? muted : gold,
              i ? 2 : 6,
            )}
          </g>
        ))}
      </>,
      reverse && index
        ? 'The draft moved to State. React reused the component in slot zero.'
        : 'The draft stays with Render. Try reversing the order with index keys.',
    )
  },
})
export function history(actions: number[]) {
  const past: number[] = [],
    future: number[] = []
  let value = 0
  for (const a of actions) {
    if (a === 0) {
      past.push(value++)
      future.length = 0
    }
    if (a === 1 && past.length) {
      future.push(value)
      value = past.pop()!
    }
    if (a === 2 && future.length) {
      past.push(value)
      value = future.pop()!
    }
  }
  return { past, value, future }
}
export const Reducer = scenario({
  title: 'Can you redo after a new edit?',
  hint: 'Build a history with Add, Undo and Redo. Replay the last 32 actions to see which snapshots the reducer keeps.',
  actions: ['Add', 'Undo', 'Redo'],
  actionLimit: 32,
  ranges: [['Actions to replay', 0, 32, 32]],
  render: ([n], _, __, events) => {
    const count = Math.min(events.length, n),
      { past, value, future } = history(events.slice(0, count))
    return show(
      flow([
        ['Past', past.length, blue],
        ['Now', value],
        ['Redo', future.length, violet],
      ]),
      count +
        ' of ' +
        events.length +
        ' actions applied. ' +
        (future.length
          ? 'Redo restores ' +
            future.at(-1) +
            '. Adding now clears that branch.'
          : 'There is no saved future. Add twice, then undo once.'),
    )
  },
})
export const Forms = scenario({
  title: 'When should a short name show an error?',
  hint: 'Type a profile name, then leave the field or submit. Compare the trimmed length with the touched flag. This local example never sends a request.',
  field: ['Display name', 'A'],
  actions: ['Blur', 'Submit'],
  blur: true,
  render: (_, __, text, events) => {
    const valid = text.trim().length >= 2,
      touched = events.includes(0),
      submitted = events.at(-1) === 1
    return show(
      flow([
        ['Length', text.trim().length, blue],
        ['Touched', touched ? 'Yes' : 'No', violet],
        [
          'Submit',
          submitted ? (valid ? 'Saved' : 'Failed') : 'Idle',
          valid ? mint : gold,
        ],
      ]),
      valid
        ? submitted
          ? 'Saved the normalized name.'
          : 'The name passes the two-character rule.'
        : touched || submitted
          ? 'Enter at least two characters. Leading and trailing spaces do not count.'
          : 'The value is invalid. The field is still untouched, so the error stays hidden.',
    )
  },
})
export const Effects = scenario({
  title: 'Can an older search overwrite a newer result?',
  hint: 'Two simulated searches start 100 ms apart. Drag to delay A, then turn on the cleanup guard. The guard ignores A after B starts.',
  ranges: [
    ['A latency (ms)', 50, 700, 460],
    ['B latency (ms)', 50, 500, 130],
  ],
  choices: [['Cleanup', 'None', 'Ignore stale']],
  render: ([a, b], [guard]) => {
    const stale = a > 100 + b && !guard
    return show(
      lanes(
        [
          ['Query A', 0, a, guard && a > 100 ? muted : gold],
          ['Query B', 100, 100 + b, mint],
        ],
        700,
      ),
      stale
        ? 'A finished last and replaced the current B results.'
        : 'B remains visible. ' +
            (guard && a > 100
              ? 'Cleanup discarded the late A callback.'
              : 'B was the last result to commit.'),
    )
  },
})
export const Virtual = scenario({
  title: 'How many rows render for one filter change?',
  hint: 'Compare a full list with a virtual window of eight visible rows. Each mounted row renders once per simulated update. Overscan adds rows on both sides.',
  ranges: [
    ['Total rows', 30, 500, 140],
    ['Overscan', 0, 10, 3],
  ],
  choices: [['Rendering', 'Window', 'Full list']],
  render: ([n, k], [full]) => {
    const count = full ? n : 8 + 2 * k
    return show(
      bars(
        [
          ['All rows', n, muted],
          ['Mounted', count],
          ['Visible', 8, gold],
        ],
        n,
      ),
      count +
        ' row renders per change. ' +
        (n - count) +
        ' rows stay outside the mounted tree.',
    )
  },
})
export const Hydration = scenario({
  title: 'Where does hydration first disagree?',
  hint: 'The server rendered a topic directory with two rows. Change the initial client filter or the row order and compare the trees before effects run.',
  choices: [
    ['Client filter', 'All', 'React only'],
    ['First topic', 'React', 'Node'],
  ],
  render: (_, [filter, order]) => {
    const client = filter
      ? ['React']
      : order
        ? ['Node', 'React']
        : ['React', 'Node']
    const server = ['React', 'Node'],
      bad = server.findIndex((v, i) => v !== client[i])
    return show(
      <>
        {[server, client].map((rows, i) => (
          <g key={i} transform={`translate(${140 + 280 * i} 40)`}>
            {label(0, 0, i ? 'Client' : 'Server')}
            {line(0, 24, 0, 58)}
            {line(-61, 58, 61, 58)}
            {[0, 1].map((j) => (
              <g key={j} transform={`translate(${j * 122 - 61} 126)`}>
                {line(0, -68, 0, -36)}
                <rect
                  x="-53"
                  y="-32"
                  width="106"
                  height="64"
                  rx="8"
                  fill={j === bad ? gold : mint}
                  opacity=".22"
                />
                {label(0, 0, rows[j] ?? '—', j === bad ? gold : mint)}
              </g>
            ))}
          </g>
        ))}
      </>,
      bad < 0
        ? 'Both trees agree. Try changing the filter before hydration.'
        : 'First mismatch at row ' +
            (bad + 1) +
            '. Reuse the server loader snapshot for the initial render.',
    )
  },
})
export const Fake = scenario({
  title: 'Would the history test catch a broken dependency?',
  hint: 'Run the same Add → Undo → Redo sequence against the real reducer or a fake that drops the redo stack. Compare what each assertion can detect.',
  choices: [
    ['Reducer', 'Real', 'Broken fake'],
    ['Assertion', 'Undo only', 'Full sequence'],
  ],
  render: (_, [fake, full]) =>
    show(
      flow([
        ['Add', 1],
        ['Undo', 0],
        ['Redo', fake ? 0 : 1, fake ? gold : mint],
      ]),
      fake && full
        ? 'Fail. Redo should restore 1, but the fake lost the future snapshot.'
        : fake
          ? 'The narrow test passes even though Redo is broken.'
          : 'Pass. Undo returns 0 and Redo restores 1.',
    ),
})
export const Subscriptions = scenario({
  title: 'Why did one socket message update the feed twice?',
  hint: 'Remount the simulated feed and deliver one message. Each mount installs a listener. Compare listener lifetimes with and without cleanup.',
  ranges: [['Remounts', 0, 4, 2]],
  choices: [['Unmount', 'Keep listener', 'Remove']],
  render: ([n], [clean]) =>
    show(
      lanes(
        series(n + 1, (i) => [
          'Feed ' + (i + 1),
          i,
          clean ? i + 1 : n + 1,
          i === n ? mint : violet,
        ]),
        n + 1,
        n + 0.8,
        'mount',
      ),
      (clean ? 1 : n + 1) +
        ' active listener(s) receive the event. ' +
        (clean || !n
          ? 'Exactly one update.'
          : 'Each old listener repeats the update.'),
    ),
})
export const Paging = scenario({
  title: 'How many times can one cursor load?',
  hint: 'Scroll toward the next page. The sentinel enters, exits and re-enters at 65%, 80% and 95% while the first request is pending. Compare the in-flight guard.',
  ranges: [['Scroll (%)', 0, 100, 95]],
  choices: [['Requests', 'Unguarded', 'One per cursor']],
  render: ([p], [guard]) => {
    const n = [65, 80, 95].filter((t) => t <= p).length
    return show(
      cells(
        24,
        (i) =>
          i < 12
            ? mint
            : i < 12 + n * 4
              ? guard && i >= 16
                ? muted
                : gold
              : ink,
        'Cursor · page 2',
      ),
      (guard ? Math.min(n, 1) : n) +
        ' requests for page 2 from ' +
        n +
        ' entrances. ' +
        (guard
          ? 'The first pending load owns the cursor.'
          : 'Amber groups represent repeated loads.'),
    )
  },
})

export const Layout = scenario({
  title: 'Will the header clear the camera cutout?',
  hint: 'Rotate this virtual device. Compare a fixed 12 px margin with padding based on its top or left safe inset. Amber marks the unsafe region.',
  ranges: [['Inset (px)', 0, 48, 32]],
  choices: [
    ['Orientation', 'Portrait', 'Landscape'],
    ['Padding', 'Fixed', 'Safe area'],
  ],
  render: ([inset], [wide, safe]) => {
    const w = wide ? 378 : 137,
      h = wide ? 142 : 216,
      pad = safe ? inset + 12 : 12
    return show(
      <g transform={`translate(${280 - w / 2} ${122 - h / 2})`}>
        <rect
          width={w}
          height={h}
          rx="18"
          stroke={muted}
          strokeWidth="4"
          fill={ink}
        />
        <rect
          width={wide ? inset : w}
          height={wide ? h : inset}
          fill={gold}
          opacity=".55"
        />
        <rect
          x={wide ? pad : 12}
          y={wide ? 12 : pad}
          width={w - (wide ? pad : 12) - 12}
          height="32"
          fill={mint}
          opacity=".8"
          rx="7"
        />
        {series(3, (i) => (
          <g key={i}>
            {line(
              wide ? pad : 12,
              (wide ? 67 : pad + 54) + i * 21,
              w - 16,
              (wide ? 67 : pad + 54) + i * 21,
              muted,
              6,
            )}
          </g>
        ))}
      </g>,
      Math.max(0, inset - pad) +
        ' px of overlap. The header starts ' +
        pad +
        ' px from the ' +
        (wide ? 'left' : 'top') +
        ' edge.',
    )
  },
})
export const Stack = scenario({
  title: 'Where will Back take a deep link?',
  hint: 'Open the same topic URL in a cold app or from a mounted directory. This simulated stack has no implicit initial route. Press Back to pop a screen.',
  choices: [['Entry', 'Cold start', 'Directory']],
  actions: ['Open link', 'Back'],
  render: (_, [warm], __, events) => {
    const stack = warm ? (['Topics'] as string[]) : []
    for (const event of events)
      if (event === 0) {
        if (stack.at(-1) !== 'Topic 7') stack.push('Topic 7')
      } else stack.pop()
    return show(
      phone([
        ['Base', stack[0] ?? '—', blue],
        ['Top', stack.at(-1) ?? 'Exit', mint],
      ]),
      stack.length +
        ' screen(s) in the stack. ' +
        (stack.length > 1
          ? 'Back returns to Topics.'
          : 'There is no earlier screen in this stack.'),
    )
  },
})
export const Draft = scenario({
  title: 'Does the profile draft survive a round trip?',
  hint: 'Edit a display name and simulate leaving and reopening the form. Compare screen-local state with a draft owned by the parent.',
  field: ['Draft', 'Rae'],
  choices: [['Owner', 'Screen', 'Parent']],
  actions: ['Leave and return'],
  clearOnEdit: true,
  render: (_, [parent], text, events) => {
    const gone = events.lastIndexOf(0) > events.lastIndexOf(-1)
    const value = gone && !parent ? '' : text
    return show(
      phone([
        ['Typing', text.slice(0, 7) || '—', blue],
        ['Reopen', value.slice(0, 7) || '—', value ? mint : gold],
      ]),
      gone
        ? parent
          ? 'The parent restored the draft after remount.'
          : 'The new screen starts with an empty field.'
        : 'The draft contains ' +
            text.length +
            ' characters. Leave the screen to test ownership.',
    )
  },
})
export const Offline = scenario({
  title: 'Can the queue survive a restart?',
  hint: 'Edit a cached topic offline. Restart the app before reconnecting, then compare an in-memory queue with a persisted one. The server applies each queued change once.',
  choices: [['Queue', 'Memory', 'Persisted']],
  actions: ['Edit offline', 'Restart', 'Reconnect'],
  render: (_, [persist], __, events) => {
    let server = 1,
      queue = 0
    for (const i of events) {
      if (i === 0) queue++
      else if (i === 1 && !persist) queue = 0
      else if (i === 2) {
        server += queue
        queue = 0
      }
    }
    return show(
      flow([
        ['Local', 'v' + (server + queue)],
        ['Queued', queue, gold],
        ['Server', 'v' + server, blue],
      ]),
      queue
        ? 'The device is ahead by ' +
            queue +
            ' edit(s). Reconnect to flush the queue.'
        : 'Queue empty. The server holds revision ' + server + '.',
    )
  },
})
export const List = scenario({
  title: 'Can a recycled row remember your edit?',
  hint: 'Row 6 starts with a draft. Scroll beyond the six-row window and back. Compare local state with a parent map keyed by ID.',
  ranges: [['First row', 1, 19, 3]],
  choices: [['Draft', 'Local', 'By ID']],
  trackPeak: true,
  render: ([start], [parent], _text, [peak = start]) => {
    const lost = !parent && peak > 6
    const visible = start <= 6 && start + 5 >= 6
    return show(
      cells(
        24,
        (i) =>
          i === 5 && !lost
            ? gold
            : i + 1 >= start && i + 1 < start + 6
              ? mint
              : muted,
        'Mounted · ' + start + ' to ' + (start + 5),
      ),
      visible
        ? lost
          ? 'Row 6 remounted with an empty draft. Switch to By ID to recover the note.'
          : 'Row 6 has its draft. Move the window past it.'
        : parent
          ? 'Row 6 unmounted. Its keyed draft survives outside the list.'
          : 'Unmounting row 6 discards its local draft. Returning creates a fresh row.',
    )
  },
})
export const Camera = scenario({
  title: 'Should the QR scanner be running?',
  hint: 'Change permission and focus independently. This simulated device starts capture only when both checks pass. No camera access is requested.',
  choices: [
    ['Permission', 'Granted', 'Revoked'],
    ['Screen', 'Focused', 'Blurred'],
  ],
  render: (_, [denied, blur]) =>
    show(
      phone([
        ['Access', denied ? 'Off' : 'On', denied ? gold : mint],
        [
          'Scanner',
          denied || blur ? 'Idle' : 'Live',
          denied || blur ? muted : mint,
        ],
      ]),
      denied
        ? 'Permission missing. Offer a way to open settings.'
        : blur
          ? 'Release the camera when the screen loses focus.'
          : 'Capture active. Try navigating away without revoking permission.',
    ),
})
export const Notifications = scenario({
  title: 'What opens a reminder?',
  hint: 'Simulate a reminder in different app states. The foreground handler updates the current screen. In the background, the system shows a notification and waits for a tap.',
  choices: [
    ['App', 'Foreground', 'Background', 'Closed'],
    ['User', 'Wait', 'Tap'],
  ],
  render: (_, [state, tap]) =>
    show(
      flow([
        ['Deliver', state ? 'System' : 'App', blue],
        ['Event', !state ? 'Receive' : tap ? 'Open' : 'Shown', gold],
        ['Screen', !state ? 'Current' : tap ? 'Detail' : '—'],
      ]),
      !state
        ? 'The active listener handles the reminder immediately.'
        : !tap
          ? 'Delivery alone does not navigate.'
          : state === 2
            ? 'Cold start. Read the notification response once the router is ready.'
            : 'Resume the running app and open the detail screen.',
    ),
})
export const Diagnostics = scenario({
  title: 'Will a fixed delay catch the validation message?',
  hint: 'Delay the simulated profile response. Compare an assertion at 300 ms with a query that waits up to one second for visible text.',
  ranges: [['Response (ms)', 50, 1400, 540]],
  render: ([delay]) =>
    show(
      lanes(
        [
          ['Request', 0, delay, blue],
          ['Fixed', 0, 300, delay <= 300 ? mint : gold],
          ['Wait for', 0, Math.min(delay, 1000), delay <= 1000 ? mint : gold],
        ],
        1400,
        delay,
      ),
      delay <= 300
        ? 'Both checks pass.'
        : delay <= 1000
          ? 'Only the visibility check passes. The fixed assertion ran before the message appeared.'
          : 'Both checks fail. The message arrives beyond the timeout.',
    ),
})
export const Builds = scenario({
  title: 'Which installed builds can take this update?',
  hint: 'Send a simulated bundle to a channel and runtime. A and B use runtime 1. C uses runtime 2. Only A is on preview.',
  choices: [
    ['Channel', 'Preview', 'Production'],
    ['Runtime', '1', '2'],
  ],
  render: (_, [prod, v]) => {
    const match = [!prod && !v, prod && !v, prod && v]
    return show(
      phone(
        match.map((ok, i) => [
          'ABC'[i],
          ok ? 'Update' : 'Skip',
          ok ? mint : muted,
        ]),
      ),
      match.some(Boolean)
        ? 'Only build ' +
            'ABC'[match.indexOf(true)] +
            ' matches both constraints.'
        : 'No preview device has runtime 2. A new native build is needed.',
    )
  },
})
