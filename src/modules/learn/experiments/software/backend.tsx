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
} from './figures'

export const Loop = scenario({
  title: 'Which callback runs first?',
  hint: 'Schedule one timer and one microtask in the same JavaScript turn. Change their registration order, then step through the simulated event loop.',
  ranges: [['Step', 0, 3, 1]],
  choices: [['Register first', 'Timer', 'Microtask']],
  render: ([n], [first]) => {
    const names = ['Script', 'Micro', 'Timer']
    return show(
      flow(
        names.map((name, i) => [
          name,
          i < n ? 'Done' : i === n ? 'Next' : 'Queued',
          i < n ? mint : i === n ? gold : muted,
        ]),
      ),
      [
        'Register ' +
          (first ? 'the microtask' : 'the timer') +
          ' first in the script.',
        'The script has returned. Drain the microtask queue.',
        'The microtask has run. The timer may now run if eligible.',
        'Trace complete. Registration order did not change callback order.',
      ][n],
    )
  },
})
export const Hono = scenario({
  title: 'Can a rejected request skip the logger?',
  hint: 'Move the logger inside or outside the validation middleware. The request travels inward and the response unwinds in reverse. Invalid input stops before the handler.',
  choices: [
    ['Outer layer', 'Logger', 'Validator'],
    ['Request', 'Invalid', 'Valid'],
  ],
  render: (_, [inner, ok]) => {
    const steps = inner
      ? ok
        ? ['Check', 'Log', 'Route', 'Log end']
        : ['Check']
      : ok
        ? ['Log', 'Check', 'Route', 'Log end']
        : ['Log', 'Check', 'Log end']
    return show(
      flow(
        steps.map((name) => [
          name,
          name === 'Check' && !ok ? '400' : '✓',
          name === 'Check' && !ok ? gold : mint,
        ]),
      ),
      ok
        ? '200. The handler ran and the response passed back through the logger.'
        : inner
          ? '400. Validation returned before the logger was entered.'
          : '400. The outer logger still sees the rejected response.',
    )
  },
})
export const Ownership = scenario({
  title: 'Does knowing the item ID grant access?',
  hint: 'Switch the caller and the owner for a local catalog record. This example requires a signed-in owner to edit an item.',
  choices: [
    ['Caller', 'Alice', 'Bob', 'Guest'],
    ['Owner', 'Alice', 'Bob'],
  ],
  render: (_, [caller, owner]) => {
    const status = caller === 2 ? 401 : caller === owner ? 200 : 403
    return show(
      flow([
        ['Identity', caller === 2 ? 'None' : ['Alice', 'Bob'][caller], blue],
        ['Owner', ['Alice', 'Bob'][owner], violet],
        ['Edit', status, status === 200 ? mint : gold],
      ]),
      status === 401
        ? 'Sign in before checking ownership.'
        : status === 403
          ? 'The identity is valid, but the caller does not own this record.'
          : 'Ownership matches. The application allows this edit.',
    )
  },
})
export const Cache = scenario({
  title: 'Which read returns an old value?',
  hint: 'A write commits at 100 ms. The cache holds v1 until eviction. Slide the read through the invalidation window and compare it with a direct database read.',
  ranges: [
    ['Read at (ms)', 0, 600, 240],
    ['Eviction delay (ms)', 0, 500, 270],
  ],
  render: ([read, d]) => {
    const stale = read >= 100 && read < 100 + d
    return show(
      lanes(
        [
          ['DB v2', 100, 600],
          ['Cache v1', 0, 100 + d, violet],
          ['Stale', 100, 100 + d, gold],
        ],
        600,
        read,
      ),
      stale
        ? 'Cache returned v1 while the database held v2. Eviction arrives in ' +
            (100 + d - read) +
            ' ms.'
        : read < 100
          ? 'Both reads return v1 before commit.'
          : 'Cache miss after eviction. The database supplies v2.',
    )
  },
})
export function schedule(workers: number, duration: number) {
  return series(6, (i) => ({
    worker: (i % workers) + 1,
    start: Math.floor(i / workers) * duration,
    end: (Math.floor(i / workers) + 1) * duration,
  }))
}
export const Workers = scenario({
  title: 'How much time is spent waiting for a worker?',
  hint: 'Six equal CPU jobs arrive together. Give each worker one job at a time. Compare queue wait with compute time in an idealized pool with enough cores.',
  ranges: [
    ['Workers', 1, 6, 2],
    ['Job time (ms)', 20, 100, 60],
  ],
  render: ([n, d]) => {
    const jobs = schedule(n, d)
    return show(
      lanes(
        jobs.map((j) => [
          'Worker ' + j.worker,
          j.start,
          j.end,
          [blue, mint, gold, violet][(j.worker - 1) % 4],
        ]),
        600,
      ),
      'The last job waits ' +
        jobs[5].start +
        ' ms, runs for ' +
        d +
        ' ms and finishes at ' +
        jobs[5].end +
        ' ms.',
    )
  },
})
export const Replay = scenario({
  title: 'Which event IDs are missing after reconnect?',
  hint: 'The server emits 12 numbered events. The client disconnects after event 3. Amber marks missed events and violet marks events recovered from a six-event replay buffer.',
  ranges: [['Reconnect after ID', 4, 12, 8]],
  choices: [['Resume', 'Live only', 'Replay']],
  render: ([n], [replay]) => {
    const lost = n - 3,
      restored = replay ? Math.min(lost, 6) : 0
    return show(
      <>
        {series(12, (i) => {
          const id = i + 1,
            c = id <= 3 || id > n ? mint : id > n - restored ? violet : gold
          return (
            <g key={id}>
              {line(38 + i * 44, 95, 38 + i * 44, 137, c, 14)}
              {label(38 + i * 44, 172, String(id), c)}
            </g>
          )
        })}
      </>,
      restored +
        ' replayed, ' +
        (lost - restored) +
        ' missing. ' +
        (lost === restored
          ? 'The sequence is complete.'
          : 'Request a snapshot if the gap cannot be replayed.'),
    )
  },
})
export const Tail = scenario({
  title: 'Can a flat median hide a slow endpoint?',
  hint: 'Twenty requests normally take 40 ms. Make the slowest requests take 800 ms. The amber mark is the nearest-rank p95, the nineteenth sorted observation.',
  ranges: [
    ['Slow requests', 0, 8, 2],
    ['Slow latency (ms)', 100, 1000, 800],
  ],
  render: ([n, d]) => {
    const data = series(20, (i) => (i < 20 - n ? 40 : d))
    return show(
      <>
        {data.map((v, i) => (
          <rect
            key={i}
            x={24 + 26 * i}
            y={210 - v * 0.18}
            width="19"
            height={v * 0.18}
            fill={i === 18 ? gold : v === 40 ? mint : violet}
          />
        ))}
        {line(502, 20, 502, 222, gold, 2, true)}
      </>,
      'Median 40 ms · p95 ' +
        data[18] +
        ' ms · mean ' +
        ((20 - n) * 40 + n * d) / 20 +
        ' ms.',
    )
  },
})
export const Shutdown = scenario({
  title: 'Which requests finish during shutdown?',
  hint: 'A stop signal closes admission. Requests that started earlier may finish during the grace period. Amber work exceeds the deadline, gray work never starts.',
  ranges: [
    ['Signal at (ms)', 0, 550, 300],
    ['Grace (ms)', 0, 400, 180],
  ],
  render: ([stop, grace]) => {
    const jobs = [
      [0, 220],
      [80, 440],
      [190, 650],
      [380, 540],
    ]
    const pending = jobs.filter(([s, e]) => s < stop && e > stop + grace).length
    return show(
      lanes(
        jobs.map(([s, e], i) => [
          'Req ' + (i + 1),
          s,
          e,
          s >= stop ? muted : e > stop + grace ? gold : mint,
        ]),
        1000,
        stop + grace,
      ),
      jobs.filter(([s]) => s >= stop).length +
        ' refused, ' +
        pending +
        ' cut short. The shutdown deadline is ' +
        (stop + grace) +
        ' ms.',
    )
  },
})

export const Lock = scenario({
  title: 'Can this dependency tree be locked?',
  hint: 'Use a small simulated lock graph. Settings requires a 2.x schema library. The available versions are 1.9 and 2.4. Try changing the direct pin and removing the settings dependency.',
  choices: [
    ['Direct pin', '1.9', '2.4', 'Any'],
    ['Settings', 'Included', 'Removed'],
  ],
  render: (_, [pin, removed]) => {
    const fail = !removed && !pin
    return show(
      flow([
        ['Project', ['1.9', '2.4', 'Any'][pin], blue],
        ['Settings', removed ? '—' : '2.x', violet],
        ['Locked', fail ? 'None' : pin ? '2.4' : '1.9', fail ? gold : mint],
      ]),
      fail
        ? 'Conflict. Version 1.9 cannot satisfy the transitive 2.x constraint.'
        : 'A compatible version exists. Sync the resolved environment from the lockfile.',
    )
  },
})
export const Async = scenario({
  title: 'Does waiting twice cost twice as much?',
  hint: 'Two independent requests start in the same task group or run sequentially. The colored spans show suspended time while the event loop can run other tasks.',
  ranges: [
    ['Request A (ms)', 20, 600, 420],
    ['Request B (ms)', 20, 600, 260],
  ],
  choices: [['Await', 'Together', 'In order']],
  render: ([a, b], [serial]) => {
    const start = serial ? a : 0,
      end = Math.max(a, start + b)
    return show(
      lanes(
        [
          ['Task A', 0, a, blue],
          ['Task B', start, start + b, violet],
          ['Join', 0, end],
        ],
        1200,
        end,
      ),
      'Both results are ready at ' +
        end +
        ' ms. Overlap saves ' +
        (a + b - end) +
        ' ms compared with sequential awaits.',
    )
  },
})
export const Catalog = scenario({
  title: 'Will the item reach the handler?',
  hint: 'Edit a local JSON body. Stock must be an integer at least zero. Try a negative count, a quoted number or a missing name. This checks the two required fields.',
  field: ['POST /items', '{"name":"Pen","stock":"3"}'],
  render: (_, __, text) => {
    let error = ''
    try {
      const item = JSON.parse(text)
      if (
        typeof item?.name !== 'string' ||
        !item.name.length ||
        item.name.length > 80
      )
        error = 'body.name must have 1–80 characters.'
      else if (!Number.isInteger(item.stock) || item.stock < 0)
        error = 'body.stock must be a nonnegative integer.'
    } catch {
      error = 'body is not valid JSON.'
    }
    return show(
      flow([
        ['Body', 'JSON', blue],
        ['Schema', error ? '422' : 'Valid', error ? gold : mint],
        ['Handler', error ? 'Skip' : 'Create', error ? muted : mint],
      ]),
      error || 'Valid item. The handler can now create the catalog record.',
    )
  },
})
export const Lifespan = scenario({
  title: 'Which resources need cleanup after failed startup?',
  hint: 'Open the pool, then the HTTP client. Fail before either acquisition or let startup finish. The simulated context stack closes acquired resources in reverse order.',
  choices: [['Fail at', 'Pool', 'Client', 'No failure']],
  render: (_, [fail]) => {
    const order = ['Client', 'Pool'].slice(2 - fail)
    return show(
      flow([
        ['Pool', fail ? 'Open' : 'Fail', fail ? mint : gold],
        [
          'Client',
          !fail ? 'Skip' : fail === 1 ? 'Fail' : 'Open',
          fail === 2 ? mint : gold,
        ],
        ['Ready', fail === 2 ? 'Yes' : 'No', blue],
      ]),
      order.length
        ? 'Close in order · ' + order.join(' → ') + '.'
        : 'No acquisition completed. There is nothing to close.',
    )
  },
})
export const Transactions = scenario({
  title: 'Does a rollback free a connection?',
  hint: 'Six transactions share a pool. Each holds its connection for 80 ms. Fail the second transaction and compare the next borrower’s start time.',
  ranges: [['Pool size', 1, 6, 2]],
  choices: [['Transaction 2', 'Commit', 'Rollback']],
  render: ([n], [rollback]) => {
    const jobs = schedule(n, 80)
    return show(
      lanes(
        jobs.map((j, i) => [
          'TX ' + (i + 1),
          j.start,
          j.end,
          i === 1 && rollback ? gold : mint,
        ]),
        480,
      ),
      6 -
        rollback +
        ' commits. Connection ' +
        jobs[1].worker +
        ' is released at ' +
        jobs[1].end +
        ' ms after either outcome.',
    )
  },
})
export const Permission = scenario({
  title: 'Can a reader write to the catalog?',
  hint: 'Choose a simulated credential and route. The service checks identity before checking the permission required by the endpoint.',
  choices: [
    ['Credential', 'Read', 'Write', 'Missing'],
    ['Route', 'Write', 'Read'],
  ],
  render: (_, [user, read]) => {
    const code = user === 2 ? 401 : user || read ? 200 : 403
    return show(
      flow([
        ['Identity', user === 2 ? 'None' : 'Known', blue],
        ['Scope', ['Read', 'Write', '—'][user], violet],
        ['HTTP', code, code === 200 ? mint : gold],
      ]),
      code === 401
        ? '401. Supply a valid credential.'
        : code === 403
          ? '403. The caller is authenticated but lacks write permission.'
          : '200. The caller satisfies the route policy.',
    )
  },
})
export const Subscribers = scenario({
  title: 'Can one slow client stall the feed?',
  hint: 'Broadcast eight messages per second for five seconds. Each subscriber has a private queue of 20 messages. Excess messages are dropped only for that client.',
  ranges: [
    ['Slow reader (msg/s)', 0, 8, 2],
    ['Time (s)', 0, 5, 4],
  ],
  render: ([r, t]) => {
    const backlog = (8 - r) * t
    return show(
      bars(
        [
          ['Healthy', 8 * t],
          ['Slow', r * t, blue],
          ['Queued', Math.min(20, backlog), violet],
          ['Dropped', Math.max(0, backlog - 20), gold],
        ],
        40,
      ),
      'The healthy client received all ' +
        8 * t +
        ' messages. The slow client lost ' +
        Math.max(0, backlog - 20) +
        '.',
    )
  },
})
export const Override = scenario({
  title: 'Can one test change the result of the next?',
  hint: 'Test A installs a fake write permission. Test B expects a read-only caller. Repeat the pair with and without teardown.',
  choices: [['Teardown', 'Keep fake', 'Restore']],
  actions: ['Run pair'],
  render: (_, [clean], __, events) => {
    const n = events.length
    return show(
      flow([
        ['Test A', n ? 'Write' : '—', blue],
        ['Cleanup', n ? (clean ? 'Clear' : 'Keep') : '—', violet],
        ['Test B', !n ? '—' : clean ? 'Pass' : 'Fail', clean ? mint : gold],
      ]),
      !n
        ? 'Run the pair to inspect the second test.'
        : n +
            ' pair(s) run. ' +
            (clean
              ? 'B sees the real read permission.'
              : 'The write override leaked into B.'),
    )
  },
})
export const Drain = scenario({
  title: 'How long should a worker stay alive?',
  hint: 'The worker becomes unready at time zero. Traffic stops after the load balancer notices. The last accepted request takes 250 ms. Adjust the termination deadline.',
  ranges: [
    ['Routing lag (ms)', 0, 400, 230],
    ['Grace (ms)', 50, 800, 400],
  ],
  render: ([lag, grace]) =>
    show(
      lanes(
        [
          ['Traffic', 0, lag, blue],
          ['Last job', lag, lag + 250, lag + 250 > grace ? gold : mint],
          ['Alive', 0, grace, violet],
        ],
        800,
        grace,
      ),
      lag + 250 > grace
        ? 'The last request needs ' +
            (lag + 250 - grace) +
            ' ms more time to finish.'
        : 'The worker drains with ' + (grace - lag - 250) + ' ms to spare.',
    ),
})
