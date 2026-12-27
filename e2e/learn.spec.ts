import { expect, test } from '@playwright/test'

const software = '/learn/software-engineering'

test('the module-boundary lesson introduces the change before the lab', async ({
  page,
}) => {
  await page.goto(`${software}/architecture-and-code-structure`)
  const main = page.getByRole('main')
  const sections = main.locator('article h2')
  await expect(sections.nth(0)).toHaveText('The change we need to make')
  await expect(sections.nth(1)).toHaveText('One ordering rule, three callers')
  const action = page.getByRole('button', {
    name: 'Switch to prerequisite order',
  })
  await expect(action.locator('svg')).toHaveCSS('width', '16px')
  expect(
    await action.locator('span').evaluate((label) => {
      const button = label.closest('button')!.getBoundingClientRect()
      const text = label.getBoundingClientRect()
      return text.left >= button.left && text.right <= button.right
    }),
  ).toBe(true)
  await action.click()
  await expect(main.getByRole('status')).toContainText(
    '3 callers or 1 catalog module',
  )
})

test('the retry lab can replay a lost response using the saved receipt', async ({
  page,
}) => {
  await page.goto(`${software}/node-and-bun-service-boundaries`)
  const policy = page.getByRole('combobox', { name: 'Retry policy' })
  const status = page.locator('.learn-experiment').getByRole('status')

  await page.getByRole('button', { name: 'Send import' }).click()
  await expect(status).toContainText('client never got the response')
  await page.getByRole('button', { name: 'Retry import' }).click()
  await expect(status).toContainText('Rows stored: 4')
  await page.getByRole('button', { name: 'Reset import' }).click()

  await policy.click()
  await page.getByRole('option', { name: 'Return the saved receipt' }).click()
  await page.getByRole('button', { name: 'Send import' }).click()
  await page.getByRole('button', { name: 'Retry import' }).click()
  await expect(status).toContainText('Rows stored: 2')
})

test('retrieval controls update the candidates and handle an empty fixture', async ({
  page,
}) => {
  await page.goto(`${software}/ai-evaluation`)
  const experiment = page.locator('.learn-experiment')
  const status = experiment.getByRole('status')
  const retriever = experiment.getByRole('combobox', { name: 'Retriever' })

  await expect(status).toContainText('50%')
  await expect(retriever).toBeEnabled()
  await expect(retriever.locator('svg')).toHaveCSS('width', '16px')
  expect(
    await retriever
      .locator('[data-slot=select-value]')
      .evaluate((label) => label.clientWidth),
  ).toBeGreaterThan(30)

  await retriever.press('ArrowDown')
  await page.getByRole('option', { name: 'Title and related terms' }).click()
  await expect(status).toContainText('100%')
  const limits = experiment.getByRole('radiogroup', { name: 'Candidate limit' })
  const one = limits.getByRole('radio', { name: '1', exact: true })
  await one.click()
  await expect(one).toBeChecked()
  await expect(status).toContainText('50%')
  await one.press('ArrowRight')
  await expect(
    limits.getByRole('radio', { name: '2', exact: true }),
  ).toBeChecked()
  await expect(status).toContainText('100%')
  await experiment.getByRole('combobox', { name: 'Query' }).click()
  await page.getByRole('option', { name: 'Audio synthesis' }).click()
  await expect(status).toContainText('Unexpected candidate')
})

test('the machine-learning lesson frames the experiment and the slider still works', async ({
  page,
}) => {
  await page.goto('/learn/machine-learning/perceptron')
  await expect(
    page.getByRole('heading', { name: 'One sample, two measurements' }),
  ).toBeVisible()
  const experiment = page.locator('.learn-experiment')
  await experiment.getByRole('slider', { name: 'Threshold' }).press('End')
  await expect(experiment.getByRole('status')).toContainText(
    'Predicted class 0',
  )
  await experiment.getByRole('button', { name: 'Reset threshold' }).click()
  await expect(experiment.getByRole('status')).toContainText(
    'Predicted class 1',
  )
})

test('the retrieval example shows its selected options without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  try {
    await page.goto(`${software}/ai-evaluation`)
    const experiment = page.locator('.learn-experiment')
    await expect(
      experiment.getByRole('combobox', { name: 'Query' }),
    ).toContainText('Lost acknowledgement')
    await expect(
      experiment.getByRole('combobox', { name: 'Retriever' }),
    ).toContainText('Title matching')
    await expect(experiment.getByRole('status')).toContainText('50%')
  } finally {
    await page.close()
  }
})
