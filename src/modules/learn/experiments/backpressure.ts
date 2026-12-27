export const recordCount = 12
export const highWaterMark = 4

const producerRate = 4

export type QueueTick = {
  sent: number
  completed: number
  paused: boolean
  resumed: boolean
  peak: number
}

export function buildQueueTrace(
  destinationRate: 1 | 2 | 3,
  honorBackpressure: boolean,
) {
  let current: QueueTick = {
    sent: 0,
    completed: 0,
    paused: false,
    resumed: false,
    peak: 0,
  }
  const trace = [current]

  while (current.completed < recordCount) {
    const completed = Math.min(
      current.sent,
      current.completed + destinationRate,
    )
    const remaining = current.sent - completed
    const resumed = current.paused && remaining === 0
    const paused = current.paused && !resumed
    const available = honorBackpressure
      ? highWaterMark - remaining
      : producerRate
    const offered = paused
      ? 0
      : Math.min(producerRate, available, recordCount - current.sent)
    const sent = current.sent + offered
    const queued = sent - completed

    current = {
      sent,
      completed,
      resumed,
      paused:
        paused ||
        (honorBackpressure && sent < recordCount && queued >= highWaterMark),
      peak: Math.max(current.peak, queued),
    }
    trace.push(current)
  }

  return trace
}
