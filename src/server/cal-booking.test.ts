import { afterEach, expect, it, vi } from 'vitest'

vi.mock('cloudflare:workers', () => ({ env: {} }))
import { env } from 'cloudflare:workers'
import {
  checkMeetingAvailability,
  checkWorkshopAvailability,
  createCalBooking,
} from './cal-booking'

afterEach(() => vi.unstubAllGlobals())

it.each([
  {
    timeZone: 'Europe/Riga',
    date: '2026-12-11',
    tooSoon: '00:00',
    atCutoff: '00:30',
  },
  {
    timeZone: 'America/Los_Angeles',
    date: '2026-12-10',
    tooSoon: '14:00',
    atCutoff: '14:30',
  },
])(
  'uses Cal.com availability limits and the local date in $timeZone',
  async ({ timeZone, date, tooSoon, atCutoff }) => {
    const now = new Date('2026-12-09T22:30:00Z')
    const start = '2026-12-10T22:30:00.000Z'
    const config = {
      apiKey: 'test-key',
      eventTypeId: 123,
      durationMinutes: 30,
    } as const
    // The provider exposes a slot at exactly 24 hours and withholds earlier
    // slots and those beyond its booking window.
    const fetchCal = vi.fn(async (url: string) => {
      const { searchParams } = new URL(url)
      const includesStart =
        searchParams.get('start')! <= start && start < searchParams.get('end')!
      return Response.json({
        status: 'success',
        data: includesStart ? { '2026-12-10': [{ start }] } : {},
      })
    })
    vi.stubGlobal('fetch', fetchCal)
    expect(
      await checkMeetingAvailability(
        config,
        timeZone,
        { date, time: tooSoon },
        now,
      ),
    ).toMatchObject({ status: 'empty', date, timeZone, time: tooSoon })
    expect(
      await checkMeetingAvailability(
        config,
        timeZone,
        { date, time: atCutoff },
        now,
      ),
    ).toMatchObject({ status: 'available', date, timeZone, starts: [start] })
    expect(
      await checkMeetingAvailability(
        config,
        timeZone,
        { date: '2026-12-18' },
        now,
      ),
    ).toMatchObject({
      status: 'empty',
      date: '2026-12-18',
      through: '2026-12-18',
      timeZone,
    })
  },
)

it('filters provider slots to tomorrow in the visitor time zone across UTC midnight', async () => {
  const fetchCal = vi.fn().mockResolvedValue(
    Response.json({
      status: 'success',
      data: {
        '2026-11-27': [
          { start: '2026-11-27T21:30:00Z' },
          { start: '2026-11-27T22:30:00Z' },
        ],
        '2026-11-28': [
          { start: '2026-11-28T10:00:00Z' },
          { start: '2026-11-28T22:00:00Z' },
        ],
      },
    }),
  )
  vi.stubGlobal('fetch', fetchCal)
  expect(
    await checkMeetingAvailability(
      { apiKey: 'test-key', eventTypeId: 123, durationMinutes: 30 },
      'Europe/Riga',
      { date: '2026-11-28' },
      new Date('2026-11-27T07:00:00Z'),
    ),
  ).toEqual({
    status: 'available',
    date: '2026-11-28',
    timeZone: 'Europe/Riga',
    eventTypeId: 123,
    durationMinutes: 30,
    starts: ['2026-11-27T22:30:00.000Z', '2026-11-28T10:00:00.000Z'],
  })
  expect(fetchCal).toHaveBeenCalledWith(
    expect.stringContaining('https://api.cal.com/v2/slots?eventTypeId=123'),
    expect.objectContaining({
      headers: expect.objectContaining({ Authorization: 'Bearer test-key' }),
    }),
  )
})

it('finds the first day with afternoon slots using local hours after a DST change', async () => {
  const config = {
    apiKey: 'test-key',
    eventTypeId: 456,
    durationMinutes: 60,
  } as const
  const now = new Date('2026-10-24T10:00:00Z')
  const fetchCal = vi.fn().mockImplementation(async () =>
    Response.json({
      status: 'success',
      data: {
        '2026-10-25': [
          { start: '2026-10-25T09:30:00Z' },
          { start: '2026-10-25T16:00:00Z' },
        ],
        '2026-10-26': [
          { start: '2026-10-26T14:00:00+02:00' },
          { start: '2026-10-26T10:00:00Z' },
          { start: '2026-10-26T12:00:00+02:00' },
        ],
        '2026-10-27': [{ start: '2026-10-27T12:00:00Z' }],
      },
    }),
  )
  vi.stubGlobal('fetch', fetchCal)
  expect(
    await checkMeetingAvailability(
      config,
      'Europe/Riga',
      { period: 'afternoon' },
      now,
    ),
  ).toEqual({
    status: 'available',
    date: '2026-10-26',
    timeZone: 'Europe/Riga',
    eventTypeId: 456,
    durationMinutes: 60,
    starts: ['2026-10-26T10:00:00.000Z', '2026-10-26T12:00:00.000Z'],
  })
  expect(
    await checkMeetingAvailability(
      config,
      'Europe/Riga',
      { date: '2026-11-30' },
      now,
    ),
  ).toEqual({ status: 'outside_window' })
  expect(fetchCal).toHaveBeenCalledTimes(1)
})

it.each([true, false])(
  'checks the next calendar week for an exact local time (matching slot: %s)',
  async (hasMatch) => {
    const config = {
      apiKey: 'test-key',
      eventTypeId: 123,
      durationMinutes: 15,
    } as const
    const fetchCal = vi.fn().mockResolvedValue(
      Response.json({
        status: 'success',
        data: {
          '2026-10-25': [{ start: '2026-10-25T12:00:00Z' }],
          '2026-10-26': [
            { start: '2026-10-26T00:00:00Z' },
            { start: '2026-10-26T12:15:00Z' },
          ],
          '2026-10-27': hasMatch ? [{ start: '2026-10-27T12:00:00Z' }] : [],
          '2026-11-02': [{ start: '2026-11-02T12:00:00Z' }],
        },
      }),
    )
    vi.stubGlobal('fetch', fetchCal)
    expect(
      await checkMeetingAvailability(
        config,
        'Europe/Riga',
        { nextWeek: true, time: '14:00', period: 'morning' },
        new Date('2026-10-24T10:00:00Z'),
      ),
    ).toEqual(
      hasMatch
        ? {
            status: 'available',
            date: '2026-10-27',
            timeZone: 'Europe/Riga',
            eventTypeId: 123,
            durationMinutes: 15,
            starts: ['2026-10-27T12:00:00.000Z'],
          }
        : {
            status: 'empty',
            date: '2026-10-26',
            through: '2026-11-01',
            timeZone: 'Europe/Riga',
            time: '14:00',
          },
    )
  },
)

it.each([
  {
    preference: { weekday: 'sunday' } as const,
    now: '2026-12-04T10:00:00Z',
    requestedDate: '2026-12-06',
    followingSlot: '2026-12-07T12:00:00Z',
    closedDay: 'weekend',
  },
  {
    preference: { weekday: 'sunday', nextWeek: true } as const,
    now: '2026-12-04T10:00:00Z',
    requestedDate: '2026-12-13',
    followingSlot: '2026-12-14T12:00:00Z',
    closedDay: 'weekend',
  },
  {
    preference: { date: '2026-12-24' },
    now: '2026-12-20T10:00:00Z',
    requestedDate: '2026-12-24',
    followingSlot: '2026-12-25T12:00:00Z',
    closedDay: 'public_holiday',
  },
  {
    preference: { date: '2027-03-26' },
    now: '2027-03-20T10:00:00Z',
    requestedDate: '2027-03-26',
    followingSlot: '2027-03-27T12:00:00Z',
    closedDay: 'public_holiday',
  },
])(
  'reports $requestedDate as $closedDay without offering a slot on another day',
  async ({ preference, now, requestedDate, followingSlot, closedDay }) => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        Response.json({
          status: 'success',
          data: { [followingSlot.slice(0, 10)]: [{ start: followingSlot }] },
        }),
      ),
    )
    expect(
      await checkMeetingAvailability(
        { apiKey: 'test-key', eventTypeId: 123, durationMinutes: 15 },
        'Europe/Riga',
        preference,
        new Date(now),
      ),
    ).toMatchObject({
      status: 'empty',
      date: requestedDate,
      through: requestedDate,
      closedDay,
    })
  },
)

it('creates a booking with the selected UTC start and preserves required host approval', async () => {
  const fetchCal = vi.fn().mockResolvedValue(
    Response.json(
      {
        status: 'success',
        data: { uid: 'booking-id', status: 'pending' },
      },
      { status: 201 },
    ),
  )
  vi.stubGlobal('fetch', fetchCal)
  const start = '2026-11-28T10:00:00.000Z'
  const attendee = {
    name: 'Visitor',
    email: 'visitor@example.com',
    timeZone: 'Europe/Riga',
  }
  const config = { apiKey: 'test-key', eventTypeId: 123 }
  expect(await createCalBooking(config, start, attendee)).toBe('pending')
  expect(fetchCal).toHaveBeenCalledWith(
    'https://api.cal.com/v2/bookings',
    expect.objectContaining({
      method: 'POST',
      headers: expect.objectContaining({ Authorization: 'Bearer test-key' }),
      body: JSON.stringify({ eventTypeId: 123, start, attendee }),
    }),
  )
  fetchCal.mockRejectedValue(new Error('network timeout'))
  expect(await createCalBooking(config, start, attendee)).toBe('unknown')
  expect(fetchCal).toHaveBeenCalledTimes(2)
})

it('previews the dedicated workshop event without returning a bookable offer', async () => {
  const original = { ...env }
  Object.assign(env, {
    CAL_WORKSHOP_EVENT_TYPE_ID: '8306792',
    CAL_API_KEY: 'test-key',
  })
  const fetchCal = vi.fn(async (_url: string, _init?: RequestInit) =>
    Response.json({
      status: 'success',
      data: { '2026-12-17': [{ start: '2026-12-17T10:00:00Z' }] },
    }),
  )
  vi.stubGlobal('fetch', fetchCal)
  try {
    expect(
      await checkWorkshopAvailability(
        'Europe/Riga',
        { weekday: 'thursday', nextWeek: true },
        'en',
        new Date('2026-12-11T09:30:00Z'),
      ),
    ).toEqual({
      status: 'available',
      date: '2026-12-17',
      timeZone: 'Europe/Riga',
      times: ['12:00'],
    })
    expect(fetchCal).toHaveBeenCalledTimes(1)
    const [url, options] = fetchCal.mock.calls[0]!
    expect(new URL(url).pathname).toBe('/v2/slots')
    expect(new URL(url).searchParams.get('eventTypeId')).toBe('8306792')
    expect(options?.method).toBeUndefined()
  } finally {
    delete env.CAL_WORKSHOP_EVENT_TYPE_ID
    delete env.CAL_API_KEY
    Object.assign(env, original)
  }
})
