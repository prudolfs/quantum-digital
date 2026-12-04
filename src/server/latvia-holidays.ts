import { addCalendarDays, weekdayIndex } from '../../shared/booking'

// Latvia's law on public holidays. https://likumi.lv/ta/id/72608
const fixedHolidays = new Set([
  '01-01',
  '05-01',
  '05-04',
  '06-23',
  '06-24',
  '11-18',
  '12-24',
  '12-25',
  '12-26',
  '12-31',
])
const songFestivalClosingDays = ['2028-07-09'] // Dates announced by the Latvian National Centre for Culture.

function easterSunday(year: number) {
  // Gregorian computus (Meeus/Jones/Butcher).
  const goldenNumber = year % 19
  const century = Math.floor(year / 100)
  const yearInCentury = year % 100
  const moonCorrection = Math.floor((century + 8) / 25)
  const epact =
    (19 * goldenNumber +
      century -
      Math.floor(century / 4) -
      Math.floor((century - moonCorrection + 1) / 3) +
      15) %
    30
  const weekdayCorrection =
    (32 +
      2 * (century % 4) +
      2 * Math.floor(yearInCentury / 4) -
      epact -
      (yearInCentury % 4)) %
    7
  const correction = Math.floor(
    (goldenNumber + 11 * epact + 22 * weekdayCorrection) / 451,
  )
  const marchDate = epact + weekdayCorrection - 7 * correction + 114
  const month = Math.floor(marchDate / 31)
  return new Date(Date.UTC(year, month - 1, (marchDate % 31) + 1))
    .toISOString()
    .slice(0, 10)
}

export function isLatvianPublicHoliday(date: string) {
  const year = date.slice(0, 4)
  if (fixedHolidays.has(date.slice(5))) return true
  if (songFestivalClosingDays.includes(date)) return true
  if (
    [`${year}-05-04`, `${year}-11-18`, ...songFestivalClosingDays].some(
      (holiday) => {
        const weekday = weekdayIndex(holiday)
        return (
          (weekday === 0 || weekday === 6) &&
          addCalendarDays(holiday, weekday === 0 ? 1 : 2) === date
        )
      },
    )
  )
    return true
  if (
    date >= `${year}-05-08` &&
    date <= `${year}-05-14` &&
    weekdayIndex(date) === 0
  )
    return true
  const easter = easterSunday(Number(year))
  return [-2, 0, 1, 49].some(
    (offset) => addCalendarDays(easter, offset) === date,
  )
}
