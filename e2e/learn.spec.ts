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

test('lesson explanations remain readable without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  try {
    await page.goto(`${software}/ai-evaluation`)
    await expect(
      page.getByRole('heading', {
        name: 'A missed lesson has several possible causes',
      }),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', {
        name: 'Measure the user-facing result as well',
      }),
    ).toBeVisible()
    await page.goto(`${software}/react-components-and-state`)
    await expect(
      page.getByRole('heading', { name: 'Why the two runs differ' }),
    ).toBeVisible()
    await page.goto(`${software}/node-event-loop`)
    await expect(
      page.getByRole('heading', { name: 'Follow the JavaScript thread' }),
    ).toBeVisible()
    await page.goto(`${software}/react-native-virtualized-list-state`)
    await expect(
      page.getByRole('heading', { name: 'The owner determines what survives' }),
    ).toBeVisible()
    await page.goto(`${software}/node-streams-and-backpressure`)
    await expect(
      page.getByRole('heading', {
        name: 'Follow the signal back to the reader',
      }),
    ).toBeVisible()
    await page.goto('/learn/animation-and-physics/position-velocity-and-time')
    await expect(
      page.getByRole('heading', { name: 'Put the units into TypeScript' }),
    ).toBeVisible()
  } finally {
    await page.close()
  }
})

test('the hero showcases every subject and links to the selected overview', async ({
  page,
}) => {
  await page.goto('/learn')
  const carousel = page.getByRole('region', { name: 'Explore Learn subjects' })
  const directory = page.getByRole('region', { name: 'Subjects', exact: true })
  await expect(directory.getByRole('link').first()).toBeVisible()
  const entries = await directory.getByRole('link').evaluateAll((links) =>
    links.map((link) => ({
      title: link.querySelector('strong')!.textContent!,
      summary: link.querySelector('strong')!.nextElementSibling!.textContent!,
      href: link.getAttribute('href'),
    })),
  )
  expect(entries.length).toBeGreaterThan(1)
  const next = carousel.getByRole('button', { name: 'Next subject' })
  await expect(next).toBeEnabled()
  await page.evaluate(() => document.fonts.ready)
  const controlPosition = () =>
    next.evaluate(
      (button) => button.getBoundingClientRect().top + window.scrollY,
    )
  const initialPosition = await controlPosition()
  for (const { title, summary, href } of entries) {
    await expect(carousel.getByRole('heading', { name: title })).toBeVisible()
    await expect(
      carousel.locator('[data-active=true]').getByText(summary),
    ).toBeVisible()
    expect(await controlPosition()).toBeCloseTo(initialPosition)
    await expect(
      carousel.getByRole('link', { name: `Explore ${title}` }),
    ).toHaveAttribute('href', href!)
    await next.press('Enter')
  }
  await expect(
    carousel.getByRole('heading', { name: entries[0].title }),
  ).toBeVisible()
  await carousel.getByRole('button', { name: 'Previous subject' }).click()
  const last = entries.at(-1)!
  await carousel.getByRole('link', { name: `Explore ${last.title}` }).click()
  await expect(
    page.getByRole('heading', { level: 1, name: last.title }),
  ).toBeVisible()
})

test('subject and nested path pages lead to existing lesson URLs', async ({
  page,
}) => {
  await page.goto(software)
  await page.getByRole('link', { name: /^Frontend and mobile/ }).click()
  await expect(page).toHaveURL(`${software}/topics/frontend-and-mobile`)
  await page.getByRole('link', { name: /^React Decide/ }).click()
  await expect(page).toHaveURL(`${software}/topics/frontend-and-mobile/react`)
  await page.getByRole('link', { name: /^React feature boundaries/ }).click()
  await expect(page).toHaveURL(`${software}/react-feature-boundaries`)
  await expect(page.locator('meta[name=robots]')).toHaveAttribute(
    'content',
    'noindex',
  )

  const sequence = page.getByRole('navigation', { name: 'Lesson navigation' })
  await expect(sequence.getByRole('link')).toHaveCount(2)
  await expect(
    sequence.getByRole('link', { name: 'React overview' }),
  ).toHaveAttribute('href', `${software}/topics/frontend-and-mobile/react`)
  await expect(
    sequence.getByRole('link', {
      name: 'React components, state and identity',
    }),
  ).toHaveAttribute('href', `${software}/react-components-and-state`)
})

test('mobile breadcrumbs and the local lesson menu work without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    baseURL,
    viewport: { width: 320, height: 680 },
  })
  try {
    await page.goto(`${software}/react-feature-boundaries`)
    const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' })
    await expect(
      breadcrumb.getByRole('link', { name: 'React', exact: true }),
    ).toBeVisible()
    await expect(
      breadcrumb.getByRole('link', { name: 'Learn', exact: true }),
    ).toBeHidden()
    const disclosure = breadcrumb.locator('.learn-ancestors summary')
    await disclosure.press('Enter')
    await expect(
      breadcrumb.getByRole('link', { name: 'Frontend and mobile' }),
    ).toBeVisible()
    await expect(
      breadcrumb.getByRole('link', { name: 'Software engineering' }),
    ).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320)
    await disclosure.press('Enter')
    await page.locator('.learn-mobile-lessons summary').press('Enter')
    const sequence = page.getByRole('navigation', {
      name: 'Lessons in React',
      exact: true,
    })
    await expect(
      sequence.getByRole('link', { name: 'React feature boundaries' }),
    ).toHaveAttribute('aria-current', 'page')
    await expect(sequence.getByRole('link')).toHaveCount(2)
    await breadcrumb.getByRole('link', { name: 'React', exact: true }).click()
    await expect(
      page.getByRole('heading', { level: 1, name: 'React', exact: true }),
    ).toBeVisible()
    await page.goto('/learn')
    await expect(
      page
        .getByRole('region', { name: 'Subjects', exact: true })
        .getByRole('link', { name: /Software engineering/ }),
    ).toBeVisible()
  } finally {
    await page.close()
  }
})

test('the desktop rail stays local and keeps the current lesson in view', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'desktop rail')
  await page.setViewportSize({ width: 1050, height: 330 })
  await page.goto('/learn/machine-learning/generalization')
  const rail = page.getByRole('navigation', {
    name: 'Lessons in Neural networks',
  })
  const current = rail.getByRole('link', {
    name: 'Check whether learning generalizes',
  })
  await expect(current).toHaveAttribute('aria-current', 'page')
  const scroll = rail.locator('.learn-rail-scroll')
  await expect
    .poll(() =>
      scroll.evaluate((node) => {
        const active = node
          .querySelector('[aria-current=page]')!
          .getBoundingClientRect()
        const bounds = node.getBoundingClientRect()
        return (
          node.scrollTop > 0 &&
          active.bottom <= bounds.bottom + 1 &&
          active.top >= bounds.top - 1
        )
      }),
    )
    .toBe(true)
  await rail
    .getByText('From a single decision to a network', { exact: true })
    .press('Enter')
  await expect(
    rail.getByRole('link', { name: 'How a perceptron makes a decision' }),
  ).toBeVisible()
  const footer = page.getByRole('navigation', { name: 'Lesson navigation' })
  await expect(
    footer.getByRole('link', { name: 'Train and test a small neural network' }),
  ).toBeVisible()
})

test('invalid Learn paths stay unpublished and Learn stays out of site discovery', async ({
  request,
}) => {
  const [missing, tooDeep, sitemap, home] = await Promise.all([
    request.get(`${software}/topics/draft-branch`),
    request.get(`${software}/topics/frontend-and-mobile/react/extra`),
    request.get('/sitemap.xml'),
    request.get('/'),
  ])
  expect(missing.status()).toBe(404)
  expect(tooDeep.status()).toBe(404)
  expect(await sitemap.text()).not.toContain('/learn')
  expect(await home.text()).not.toMatch(/href="\/learn(?:[/"?#])/)
})

test('React drafts follow stable IDs and stay in the same slot with position keys', async ({
  page,
}) => {
  await page.goto(`${software}/topics/frontend-and-mobile/react`)
  await page
    .getByRole('link', { name: /^React components, state and identity/ })
    .click()
  const lab = page.getByRole('region', { name: 'Lesson experiment' })
  const activation = lab.getByRole('textbox', { name: 'Draft for Activation' })
  const perceptron = lab.getByRole('textbox', { name: 'Draft for Perceptron' })
  const reverse = lab.getByRole('button', { name: 'Reverse order' })

  await activation.fill('Explain sigmoid')
  await reverse.press('Enter')
  await expect(lab.getByRole('textbox').first()).toHaveAccessibleName(
    'Draft for Perceptron',
  )
  await expect(activation).toHaveValue('Explain sigmoid')
  await expect(perceptron).toHaveValue('')

  const strategy = lab.getByRole('combobox', { name: 'Key strategy' })
  await strategy.press('ArrowDown')
  await page.getByRole('option', { name: 'List position' }).click()
  await expect(activation).toHaveValue('')
  await activation.fill('Compare the slopes')
  await reverse.press('Enter')
  await expect(perceptron).toHaveValue('Compare the slopes')
  await expect(activation).toHaveValue('')
  await lab.getByRole('button', { name: 'Reset drafts' }).click()
  await expect(perceptron).toHaveValue('')

  await page
    .getByRole('navigation', { name: 'Lesson navigation' })
    .getByRole('link', { name: 'React feature boundaries' })
    .click()
  await expect(page).toHaveURL(`${software}/react-feature-boundaries`)
})

test('the Node.js trace distinguishes I/O wait from event-loop blocking', async ({
  page,
}) => {
  await page.goto(`${software}/topics/backend-services/node-and-bun`)
  await page
    .getByRole('link', {
      name: /^How the Node.js event loop handles two requests/,
    })
    .click()
  const lab = page.getByRole('region', { name: 'Lesson experiment' })
  const step = lab.getByRole('button', { name: 'Step forward' })
  await expect(step).toBeEnabled()
  await step.press('Enter')
  await expect(
    lab.getByText('Can respond at 100 ms. Waited 0 ms.'),
  ).toBeVisible()
  await expect(lab.getByText('Queued since 100 ms.')).toBeVisible()
  await step.press('Enter')
  await expect(
    lab.getByText('Can respond at 300 ms. Waited 200 ms.'),
  ).toBeVisible()

  await lab.getByRole('combobox', { name: 'Request B arrives at' }).click()
  await page.getByRole('option', { name: '250 ms' }).click()
  await lab.getByRole('button', { name: 'Play timeline' }).click()
  await expect(
    lab.getByRole('button', { name: 'Pause timeline' }),
  ).toBeVisible()
  await expect(
    lab.getByText('Can respond at 250 ms. Waited 0 ms.'),
  ).toBeVisible()
  await expect(
    lab.getByText('Can respond at 300 ms. Waited 50 ms.'),
  ).toBeVisible()
  await lab.getByRole('button', { name: 'Reset timeline' }).click()
  await expect(lab.getByRole('status')).toContainText('A starts in both runs')

  await page
    .getByRole('navigation', { name: 'Lesson navigation' })
    .getByRole('link', { name: 'Node.js streams and backpressure' })
    .click()
  await expect(page).toHaveURL(`${software}/node-streams-and-backpressure`)
})

test('React Native drafts depend on the owner when a virtualized row unmounts', async ({
  page,
}) => {
  await page.goto(`${software}/topics/frontend-and-mobile/react-native`)
  await page
    .getByRole('link', { name: /^State lifetime in React Native lists/ })
    .click()
  const lab = page.getByRole('region', { name: 'Lesson experiment' })
  const note = lab.getByRole('textbox', { name: 'Draft for Activation' })
  const away = lab.getByRole('button', { name: 'Jump to later lessons' })
  const back = lab.getByRole('button', { name: 'Back to Activation' })
  const status = lab.getByRole('status')

  await note.fill('Keep this until I return')
  await away.press('Enter')
  await expect(note).toHaveCount(0)
  await expect(status).toContainText('has unmounted')
  await back.press('Enter')
  await expect(note).toHaveValue('')

  await lab.getByRole('combobox', { name: 'Draft owner' }).click()
  await page.getByRole('option', { name: 'In the screen' }).click()
  await note.fill('Retained by the screen')
  await lab
    .getByRole('region', { name: 'Scrollable lesson notes' })
    .evaluate((region) => {
      region.scrollTop = region.scrollHeight
    })
  await expect(note).toHaveCount(0)
  await expect(status).toContainText('Drafts are stored in the screen')
  await back.press('Enter')
  await expect(note).toHaveValue('Retained by the screen')

  await page
    .getByRole('navigation', { name: 'Lesson navigation' })
    .getByRole('link', { name: 'React Native feature boundaries' })
    .click()
  await expect(page).toHaveURL(`${software}/react-native-feature-boundaries`)
})

test('the streams lab shows queue growth and resumes production after drain', async ({
  page,
}) => {
  await page.goto(`${software}/node-streams-and-backpressure`)
  const lab = page.getByRole('region', { name: 'Lesson experiment' })
  const step = lab.getByRole('button', { name: 'Step forward' })
  const status = lab.getByRole('status')
  await expect(step).toBeEnabled()
  await step.press('Enter')
  await expect(status).toContainText('4 queued without backpressure. 4 queued')
  await step.press('Enter')
  await expect(status).toContainText('7 queued without backpressure. 3 queued')
  await expect(lab.getByText('Waiting for drain')).toBeVisible()
  for (let tick = 3; tick <= 5; tick++) await step.press('Enter')
  await expect(
    lab.getByText('Drain signaled. The producer sent the next records.'),
  ).toBeVisible()

  await lab.getByRole('combobox', { name: 'Destination speed' }).click()
  await page.getByRole('option', { name: '3 records per tick' }).click()
  await expect(status).toContainText('Tick 0')
  await lab.getByRole('button', { name: 'Play queues' }).click()
  await expect(status).toContainText(
    'The queues peaked at 6 without backpressure and 4 with it.',
    { timeout: 10_000 },
  )
  await lab.getByRole('button', { name: 'Reset queues' }).click()
  await expect(status).toContainText('Tick 0')

  await page
    .getByRole('navigation', { name: 'Lesson navigation' })
    .getByRole('link', { name: 'Service boundaries in Node.js and Bun' })
    .click()
  await expect(page).toHaveURL(`${software}/node-and-bun-service-boundaries`)
})

test('the neural-network path ends with a complete training and test experiment', async ({
  page,
}) => {
  const subject = '/learn/machine-learning'
  let lesson = 'perceptron'
  await page.goto(`${subject}/${lesson}`)

  const sequence = page.getByRole('navigation', { name: 'Lesson navigation' })
  for (const next of [
    'activation-functions',
    'forward-propagation',
    'loss-functions',
    'gradient-descent',
    'backpropagation',
    'generalization',
    'train-a-small-network',
  ]) {
    const nextLink = sequence.locator(`[href="${subject}/${next}"]`)
    await nextLink.click()
    await expect(page).toHaveURL(`${subject}/${next}`)
    await expect(
      sequence.locator(`[href="${subject}/${lesson}"]`),
    ).toBeVisible()
    lesson = next
  }

  const trace = page.getByRole('region', {
    name: 'Trace the first training example',
  })
  const advance = trace.getByRole('button', { name: 'Next trace step' })
  const calculation = trace.getByRole('status')
  await expect(advance).toBeEnabled()
  await expect(calculation).toContainText('0.55746')
  await advance.press('Enter')
  await expect(calculation).toContainText('0.19584')
  await advance.press('Enter')
  await expect(calculation).toContainText('-0.03189')
  await advance.press('Enter')
  await expect(calculation).toContainText('0.61595')
  await expect(calculation).toContainText('0.15786')
  await trace
    .getByRole('button', { name: 'Previous trace step' })
    .press('Enter')
  await expect(calculation).toContainText('-0.03189')

  const trial = page.getByRole('region', {
    name: 'Choose a checkpoint, then test it',
  })
  const picker = trial.getByRole('combobox', { name: 'Checkpoint epoch' })
  const report = trial.getByRole('status')
  const results = trial.getByRole('table', {
    name: 'Held-out predictions at epoch 200',
  })
  await expect(results).toHaveCount(0)
  await picker.press('ArrowDown')
  await page.getByRole('option', { name: 'Epoch 200' }).click()
  await expect(report).toContainText('Validation 0.05610')
  await expect(report).not.toContainText('Held-out')
  await trial
    .getByRole('button', { name: 'Reveal held-out test' })
    .press('Enter')
  await expect(results.getByRole('row')).toHaveCount(7)
  await expect(results.getByText('Miss', { exact: true })).toHaveCount(1)
  await expect(report).toContainText('Held-out test 0.06297 · 5 of 6 correct')
  await expect(picker).toBeDisabled()
  await trial.getByRole('button', { name: 'Restart checkpoint choice' }).click()
  await expect(results).toHaveCount(0)
  await expect(picker).toBeEnabled()
  await expect(picker).toContainText('Epoch 0')
  await expect(
    sequence.getByRole('link', { name: 'Neural networks overview' }),
  ).toBeVisible()
})

test('the motion subject compares frame-based and elapsed-time updates in Pixi', async ({
  page,
}) => {
  const subject = '/learn/animation-and-physics'
  await page.goto('/learn')
  await page
    .getByRole('region', { name: 'Subjects', exact: true })
    .getByRole('link', { name: /^Animation and physics/ })
    .click()
  await expect(page).toHaveURL(subject)
  await page.getByRole('link', { name: /^Motion in TypeScript/ }).click()
  await page
    .getByRole('link', { name: /^Make motion independent of frame rate/ })
    .click()
  await expect(page).toHaveURL(`${subject}/position-velocity-and-time`)

  const lab = page.getByRole('region', { name: 'Lesson experiment' })
  await expect(lab.locator('[data-renderer=pixi] canvas')).toBeVisible()
  const rate = lab.getByRole('combobox', { name: 'Simulated frame rate' })
  await rate.press('ArrowDown')
  await page.getByRole('option', { name: '30 FPS' }).click()
  const step = lab.getByRole('button', { name: 'Step one frame' })
  await step.press('Enter')
  await expect(lab.getByRole('status')).toContainText(
    'Frame 1. Frame-based position 0.34 units. Elapsed-time position 0.68 units.',
  )
  await lab.getByRole('button', { name: 'Play motion' }).click()
  await expect(lab.getByRole('button', { name: 'Replay motion' })).toBeEnabled()
  await expect(lab.getByRole('row', { name: /Frame-based/ })).toContainText(
    '30.00 units',
  )
  await expect(lab.getByRole('row', { name: /Elapsed time/ })).toContainText(
    '80.00 units',
  )

  await rate.click()
  await page.getByRole('option', { name: '120 FPS' }).click()
  await expect(lab.getByRole('status')).toContainText('Frame 0.')
  await lab.getByRole('button', { name: 'Play motion' }).click()
  await expect(lab.getByRole('button', { name: 'Replay motion' })).toBeEnabled()
  await expect(lab.getByRole('row', { name: /Frame-based/ })).toContainText(
    '240.00 units',
  )
  await expect(lab.getByRole('row', { name: /Elapsed time/ })).toContainText(
    '80.00 units',
  )
  await lab.getByRole('button', { name: 'Reset motion' }).click()
  await expect(lab.getByRole('status')).toContainText('Frame 0.')

  await lab.getByRole('combobox', { name: 'Acceleration' }).click()
  await page.getByRole('option', { name: '0 units/s²', exact: true }).click()
  await step.press('Enter')
  const elapsed = lab.getByRole('row', { name: /Elapsed time/ })
  await expect(
    elapsed.getByRole('cell', { name: '0.17 units', exact: true }),
  ).toBeVisible()
  await expect(
    elapsed.getByRole('cell', { name: '20.00 units/s', exact: true }),
  ).toBeVisible()
})
