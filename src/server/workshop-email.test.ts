import { expect, test } from 'vitest'
import { workshopEmail } from '../../shared/workshop-email'

test('English full-price mail keeps the private link and omits the discount', () => {
  const url = 'https://cal.com/d/test?a=1&b=2'
  const mail = workshopEmail('en', 14900, url, 'https://example.com')
  expect(mail.html).toContain('lang="en"')
  expect(mail.html).toContain('href="https://cal.com/d/test?a=1&amp;b=2"')
  expect(mail.text).toContain(url)
  for (const body of [mail.html, mail.text]) {
    expect(body).toContain('€149')
    expect(body).not.toContain('Regional discount')
    expect(body).toContain('Already requested a time?')
  }
})
