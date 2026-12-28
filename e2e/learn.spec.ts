import { expect, test } from '@playwright/test'

const software = '/learn/software-engineering'

test('retired software engineering lessons and paths return 404', async ({
  request,
}) => {
  const retired = [
    '/architecture-and-code-structure',
    '/rust-migration',
    '/node-event-loop',
    '/node-and-bun-service-boundaries',
    '/topics/backend-services/node-and-bun',
  ]
  for (const path of retired) {
    const response = await request.get(software + path, { maxRedirects: 0 })
    expect(response.status()).toBe(404)
  }
})

test('the Applied AI paths connect the book examples and follow-on sequence', async ({
  page,
}) => {
  const overview = `${software}/topics/applied-ai`
  await page.goto(overview)
  await page.getByRole('link', { name: /^AI Engineering Build/ }).click()
  await expect(page).toHaveURL(`${overview}/ai-engineering`)
  await page
    .getByRole('link', { name: /^Tool authority and durable writes/ })
    .click()
  await expect(page).toHaveURL(`${software}/ai-workflows`)
  await expect(page.locator('article pre').first()).toContainText('save_draft')

  await page
    .getByRole('link', { name: 'Durable approvals', exact: true })
    .click()
  await expect(page).toHaveURL(`${software}/langchain-durable-approvals`)
  await expect(page.locator('article pre').first()).toContainText('SqliteSaver')

  await page.goto(`${software}/ai-operations`)
  await page
    .getByRole('navigation', { name: 'Lesson navigation' })
    .getByRole('link', { name: 'LangChain and LangGraph' })
    .click()
  await expect(page).toHaveURL(`${overview}/langchain-and-langgraph`)
  await expect(
    page.getByRole('heading', { name: 'Retrieval and serving' }),
  ).toBeVisible()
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
        name: 'Measure the components and the task',
      }),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', {
        name: 'Example · Test the application boundaries',
      }),
    ).toBeVisible()
    await page.goto(`${software}/react-components-and-state`)
    await expect(
      page.getByRole('heading', { name: 'Render, commit, and match identity' }),
    ).toBeVisible()
    await page.goto(`${software}/fastapi-service-boundaries`)
    await expect(
      page.getByRole('heading', { name: 'ASGI, routes, and models' }),
    ).toBeVisible()
    await page.goto(`${software}/react-native-virtualized-list-state`)
    await expect(
      page.getByRole('heading', { name: 'Render the visible work' }),
    ).toBeVisible()
    await page.goto(`${software}/node-streams-and-backpressure`)
    await expect(
      page.getByRole('heading', {
        name: 'Buffers and backpressure',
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
  await page
    .getByRole('link', { name: /^React Build React web features/ })
    .click()
  await expect(page).toHaveURL(`${software}/topics/frontend-and-mobile/react`)
  await page
    .getByRole('link', { name: /^Components, rendering, and identity/ })
    .click()
  await expect(page).toHaveURL(`${software}/react-components-and-state`)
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
      name: 'State, reducers, and shared data',
    }),
  ).toHaveAttribute('href', `${software}/react-state-and-reducers`)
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
    await page.locator('.learn-mobile-lessons > summary').press('Enter')
    const sequence = page.getByRole('navigation', {
      name: 'Lessons in React',
      exact: true,
    })
    await expect(
      sequence.getByRole('link', { name: 'Testing and project structure' }),
    ).toHaveAttribute('aria-current', 'page')
    await expect(sequence.locator('a')).toHaveCount(9)
    await sequence
      .getByText('React fundamentals', { exact: true })
      .press('Enter')
    await expect(
      sequence.getByRole('link', {
        name: 'Components, rendering, and identity',
      }),
    ).toBeVisible()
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

test('the book-based React lessons show their examples and link in chapter order', async ({
  page,
}) => {
  await page.goto(`${software}/react-components-and-state`)
  await expect(
    page.getByRole('heading', {
      name: 'Example · Keep drafts attached to their rows',
    }),
  ).toBeVisible()
  await expect(page.locator('article pre').first()).toContainText(
    'Use position keys',
  )

  const sequence = page.getByRole('navigation', { name: 'Lesson navigation' })
  await sequence
    .getByRole('link', { name: 'State, reducers, and shared data' })
    .click()
  await expect(page).toHaveURL(`${software}/react-state-and-reducers`)
  await expect(page.locator('article pre').first()).toContainText(
    'historyReducer',
  )
  await expect(page.locator('article pre').nth(1)).toContainText('useInbox')
  await expect(
    sequence.getByRole('link', { name: 'Components, rendering, and identity' }),
  ).toHaveAttribute('href', `${software}/react-components-and-state`)
})

test('the Node.js and Hono path links the stream and HTTP lessons', async ({
  page,
}) => {
  await page.goto(`${software}/topics/backend-services/node-and-hono`)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Node.js and Hono' }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Runtime fundamentals' }),
  ).toBeVisible()
  await page
    .getByRole('link', { name: /^Async work, files, and streams/ })
    .click()
  await expect(page).toHaveURL(`${software}/node-streams-and-backpressure`)
  await expect(page.locator('article pre').first()).toContainText('createGzip')
  await page
    .getByRole('navigation', { name: 'Lesson navigation' })
    .getByRole('link', { name: 'Build an HTTP API with Hono' })
    .click()
  await expect(page).toHaveURL(`${software}/node-hono-api`)
  await expect(page.locator('article pre').first()).toContainText('zValidator')
})

test('the React Native book links its examples to the React foundations', async ({
  page,
}) => {
  await page.goto(`${software}/topics/frontend-and-mobile/react-native`)
  await expect(
    page.getByRole('heading', { name: 'Device capabilities' }),
  ).toBeVisible()
  await page
    .getByRole('link', { name: /^Queries, persistence, and offline behavior/ })
    .click()
  await expect(page).toHaveURL(`${software}/react-native-feature-boundaries`)
  await expect(page.locator('article pre').first()).toContainText('AppState')
  await page
    .getByRole('navigation', { name: 'Lesson navigation' })
    .getByRole('link', { name: 'Lists, images, gestures, and animation' })
    .click()
  await expect(page).toHaveURL(
    `${software}/react-native-virtualized-list-state`,
  )
  await expect(page.locator('article pre').first()).toContainText(
    'usePanGesture',
  )
  await page.getByRole('link', { name: 'React rendering performance' }).click()
  await expect(page).toHaveURL(`${software}/react-rendering-performance`)
  await expect(page.locator('article pre').first()).toContainText(
    'useVirtualizer',
  )
})

test('the Python book links request validation and shared backend concepts', async ({
  page,
}) => {
  await page.goto(`${software}/topics/backend-services/python-and-fastapi`)
  await expect(
    page.getByRole('heading', { name: 'FastAPI and data' }),
  ).toBeVisible()
  await page
    .getByRole('link', { name: /^Build and validate a FastAPI API/ })
    .click()
  await expect(page).toHaveURL(`${software}/fastapi-service-boundaries`)
  await expect(page.locator('article pre').first()).toContainText('APIRouter')
  await page
    .getByRole('navigation', { name: 'Lesson navigation' })
    .getByRole('link', { name: 'Dependencies, middleware, and lifespan' })
    .click()
  await expect(page).toHaveURL(`${software}/python-dependencies-and-lifespan`)
  await page.goto(`${software}/python-database-and-caching`)
  await page
    .getByRole('link', { name: 'Databases and caching', exact: true })
    .click()
  await expect(page).toHaveURL(`${software}/node-databases-and-caching`)

  await page.setViewportSize({ width: 320, height: 680 })
  await page.goto(`${software}/python-streaming-and-realtime`)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  )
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
    sequence.getByRole('link', { name: 'Neural networks with Python' }),
  ).toHaveAttribute('href', `${subject}/topics/neural-networks-with-python`)
})

test('the Python and deep-learning paths render the book equations and link in chapter order', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  const subject = '/learn/machine-learning'
  try {
    await page.goto(`${subject}/topics/neural-networks-with-python`)
    await page
      .getByRole('link', { name: /^Recognizing handwritten digits/ })
      .click()
    await expect(
      page.locator('article math[display="block"] mfrac'),
    ).toBeVisible()
    await expect(
      page.getByRole('link', { name: 'setup instructions' }),
    ).toHaveAttribute(
      'href',
      `${subject}/recognizing-handwritten-digits#run-the-examples`,
    )
    await expect(page.locator('#run-the-examples')).toBeVisible()

    const sequence = page.getByRole('navigation', { name: 'Lesson navigation' })
    await sequence.getByRole('link', { name: 'Backpropagation' }).click()
    await expect(page).toHaveURL(`${subject}/digit-classifier-backpropagation`)
    await expect(
      page.locator('article math').filter({ hasText: 'δ' }).first(),
    ).toBeVisible()
    await expect(
      page.getByRole('link', { name: 'Follow the gradient backward' }),
    ).toHaveAttribute('href', `${subject}/backpropagation`)
    await sequence
      .getByRole('link', { name: 'Improving how networks learn' })
      .click()
    await sequence
      .getByRole('link', { name: 'Deep learning', exact: true })
      .click()
    await expect(page).toHaveURL(`${subject}/topics/deep-learning`)
    await page.getByRole('link', { name: /^Universal approximation/ }).click()
    await sequence
      .getByRole('link', { name: 'Why deep networks are hard to train' })
      .click()
    await sequence
      .getByRole('link', {
        name: 'Convolutional networks and modern deep learning',
      })
      .click()
    await expect(page).toHaveURL(`${subject}/convolutional-networks`)
    await expect(page.locator('article pre').first()).toContainText('nn.Conv2d')
  } finally {
    await page.close()
  }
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
