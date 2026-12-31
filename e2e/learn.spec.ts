import { learnExperimentIds } from '../src/modules/learn/experiments/ids'
import { expect, test, type Locator, type Page } from '@playwright/test'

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
  const threshold = experiment.getByRole('slider', { name: 'Threshold' })
  await expect(threshold).toBeEnabled()
  await threshold.press('End')
  await expect(experiment.getByRole('status')).toContainText(
    'Predicted class 0',
  )
  await experiment.getByRole('button', { name: 'Reset threshold' }).click()
  await expect(experiment.getByRole('status')).toContainText(
    'Predicted class 1',
  )
})

test.describe('server-rendered article text', () => {
  test.use({ javaScriptEnabled: false })

  test('lesson explanations remain readable across subjects', async ({
    page,
  }) => {
    const article = page.getByRole('article')
    await page.goto('/learn/machine-learning/convolutional-networks')
    await expect(
      article.getByRole('heading', {
        name: 'Convolution, channels, and pooling',
      }),
    ).toBeVisible()
    await expect(
      article.getByRole('heading', {
        name: 'Training and evaluation in PyTorch',
      }),
    ).toBeVisible()
    await page.goto(`${software}/ai-evaluation`)
    await expect(
      article.getByRole('heading', {
        name: 'Measure the components and the task',
      }),
    ).toBeVisible()
    await expect(
      article.getByRole('heading', {
        name: 'Example · Test the application boundaries',
      }),
    ).toBeVisible()
    await page.goto(`${software}/react-components-and-state`)
    await expect(
      article.getByRole('heading', {
        name: 'Render, commit, and match identity',
      }),
    ).toBeVisible()
    await page.goto(`${software}/fastapi-service-boundaries`)
    await expect(
      article.getByRole('heading', { name: 'ASGI, routes, and models' }),
    ).toBeVisible()
    await page.goto(`${software}/react-native-virtualized-list-state`)
    await expect(
      article.getByRole('heading', { name: 'Render the visible work' }),
    ).toBeVisible()
    await page.goto(`${software}/node-streams-and-backpressure`)
    await expect(
      article.getByRole('heading', {
        name: 'Buffers and backpressure',
      }),
    ).toBeVisible()
    await expect(
      article.getByText('A timer specifies the earliest time eligible to run.'),
    ).toBeVisible()
    await page.goto('/learn/animation-and-physics/position-velocity-and-time')
    await expect(
      article.getByRole('heading', {
        name: 'Position, velocity, and acceleration',
      }),
    ).toBeVisible()
  })
})

test('the hero showcases every teaching subject and links to the selected overview', async ({
  page,
}) => {
  await page.goto('/learn')
  const carousel = page.getByRole('region', { name: 'Explore Learn subjects' })
  const directory = page.getByRole('region', { name: 'Subjects', exact: true })
  await expect(directory.getByRole('link').first()).toBeVisible()
  const entries = await directory
    .getByRole('link')
    .filter({ hasNotText: /^Resources/ })
    .evaluateAll((links) =>
      links.map((link) => ({
        title: link.querySelector('strong')!.textContent!,
        summary: link.querySelector('strong')!.nextElementSibling!.textContent!,
        href: link.getAttribute('href'),
      })),
    )
  expect(entries.length).toBeGreaterThan(1)
  const dot = (title: string) =>
    carousel.getByRole('button', { name: 'Show ' + title, exact: true })
  const first = dot(entries[0].title)
  await expect(first).toBeEnabled()
  await page.evaluate(() => document.fonts.ready)
  const position = () =>
    directory.evaluate(
      (element) => element.getBoundingClientRect().top + scrollY,
    )
  const initialPosition = await position()
  for (const { title, summary, href } of entries) {
    await dot(title).click()
    await expect(dot(title)).toHaveAttribute('aria-current', 'true')
    await expect(carousel.getByRole('heading', { name: title })).toBeVisible()
    await expect(
      carousel.locator('[data-active=true]').getByText(summary),
    ).toBeVisible()
    expect(await position()).toBeCloseTo(initialPosition)
    await expect(
      carousel.getByRole('link', { name: 'Explore ' + title }),
    ).toHaveAttribute('href', href!)
  }
  await dot(entries.at(-1)!.title).press('ArrowRight')
  await expect(first).toBeFocused()
  await first.press('ArrowLeft')
  const last = entries.at(-1)!
  await carousel.getByRole('link', { name: `Explore ${last.title}` }).click()
  await expect(
    page.getByRole('heading', { level: 1, name: last.title }),
  ).toBeVisible()
})

test('Resources opens a stacked directory of external courses', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/learn')
  await page.getByRole('link', { name: /^Resources / }).click()
  await expect(page).toHaveURL('/learn/resources')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Resources' }),
  ).toBeVisible()
  await expect(page.locator('.learn-carousel')).toHaveCount(0)
  const sections = page.locator('.guidance-section')
  await expect(sections).toHaveCount(3)
  let bottom = 0
  for (const [i, [name, url]] of [
    ['Database School', 'https://databaseschool.com/'],
    ['Three.js Journey', 'https://threejs-journey.com/'],
    ['AI Hero', 'https://www.aihero.dev/'],
  ].entries()) {
    const section = sections.nth(i)
    await section.scrollIntoViewIfNeeded()
    await expect(
      section.getByRole('link', { name: 'Visit ' + name }),
    ).toHaveAttribute('href', url)
    await expect(section.locator('img')).toHaveJSProperty('complete', true)
    await expect
      .poll(() =>
        section
          .locator('img')
          .evaluate((img: HTMLImageElement) => img.naturalWidth),
      )
      .toBeGreaterThan(0)
    const box = (await section.boundingBox())!
    expect(box.y + (await page.evaluate(() => scrollY))).toBeGreaterThanOrEqual(
      bottom,
    )
    bottom = box.y + box.height + (await page.evaluate(() => scrollY))
    const art = (await section.locator('figure').boundingBox())!
    const copy = (await section.locator('h2').boundingBox())!
    if (page.viewportSize()!.width > 840)
      expect(art.x < copy.x).toBe(i % 2 === 0)
    else expect(art.y).toBeGreaterThan(copy.y)
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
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
    'max-image-preview:large',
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

test('mobile breadcrumbs and the local lesson menu support keyboard navigation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 })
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
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  )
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
  await sequence.getByText('React fundamentals', { exact: true }).press('Enter')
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

test('published Learn pages enter discovery while invalid paths stay unpublished', async ({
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
  const xml = await sitemap.text()
  expect(xml).toContain('/learn</loc>')
  expect(xml).not.toContain('/draft-branch')
  expect(await home.text()).toContain('href="/learn"')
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
  await trace.getByRole('button', { name: 'Reset experiment' }).click()
  await expect(calculation).toContainText('0.55746')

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
  page,
}) => {
  const subject = '/learn/machine-learning'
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
})

test('the animation book paths link motion foundations to the advanced examples', async ({
  page,
}) => {
  const subject = '/learn/animation-and-physics'
  const topics = `${subject}/topics`
  await page.goto('/learn')
  await page
    .getByRole('region', { name: 'Subjects', exact: true })
    .getByRole('link', { name: /^Animation and physics/ })
    .click()
  await expect(page).toHaveURL(subject)

  await page.getByRole('link', { name: /^Motion in TypeScript/ }).click()
  await expect(page).toHaveURL(`${topics}/motion-in-typescript`)
  await page.getByRole('link', { name: /^Velocity and acceleration/ }).click()
  await expect(page).toHaveURL(`${subject}/position-velocity-and-time`)
  await expect(page.locator('article pre').first()).toContainText('stepShip')

  const sequence = page.getByRole('navigation', { name: 'Lesson navigation' })
  for (const [lesson, title, path] of [
    ['motion-dragging-and-throwing', 'Simulation', 'simulation'],
    ['motion-inverse-kinematics', 'Graphics', 'graphics'],
    ['motion-tips-and-tricks', 'Spatial simulation', 'spatial-simulation'],
    [
      'advanced-numerical-integration',
      'Advanced graphics',
      'advanced-graphics',
    ],
  ]) {
    await page.goto(`${subject}/${lesson}`)
    await sequence.getByRole('link', { name: title, exact: true }).click()
    await expect(page).toHaveURL(`${topics}/${path}`)
  }

  await page
    .getByRole('link', { name: /^Fragment shaders and filters/ })
    .click()
  await expect(page.locator('article pre').first()).toContainText('Filter.from')
  await sequence.getByRole('link', { name: 'Tweens and timelines' }).click()
  await expect(page).toHaveURL(`${subject}/advanced-tweens-and-timelines`)
})

test('compare a burst and inspect the evidence sent to the assistant', async ({
  page,
}) => {
  await page.goto(`${software}/node-streams-and-backpressure`)
  const lab = page.locator('#experiment')
  const time = lab.getByRole('slider', { name: 'Time (s)' })
  await expect(time).toBeEnabled()
  await time.press('End')
  await expect(lab).toContainText('0 KiB queued')
  await lab.getByRole('button', { name: 'Backpressure on' }).click()
  await expect(lab).toContainText('24 KiB queued')
  await lab.getByRole('button', { name: 'Reset experiment' }).click()
  await expect(time).toHaveValue('0')
  await expect(
    lab.getByRole('button', { name: 'Backpressure on' }),
  ).toBeVisible()
  await page.goto(`${software}/ai-hybrid-retrieval`)
  await expect(lab.getByRole('status')).toContainText('unexplained')
  const depth = lab.getByRole('slider')
  await expect(depth).toBeEnabled()
  await depth.press('ArrowRight')
  await expect(lab.getByRole('status')).toContainText('expired')
  await lab.getByRole('button', { name: 'Reset experiment' }).click()
  await expect(lab.getByRole('status')).toContainText('unexplained')
})

test('drag a boundary and compare validation runs', async ({ page }) => {
  await page.goto('/learn/machine-learning/perceptron')
  const lab = page.locator('.learn-experiment')
  await expect(lab.getByRole('slider')).toBeEnabled()
  const plot = lab.getByRole('img')
  await plot.scrollIntoViewIfNeeded()
  const box = await plot.boundingBox()
  if (!box) throw new Error('Missing boundary plot')
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.84, box.y + box.height * 0.24, {
    steps: 5,
  })
  await page.mouse.up()
  await expect(lab.getByRole('status')).toContainText('Predicted class 0')
  await page.goto('/learn/machine-learning/generalization')
  const epoch = lab.getByRole('slider', { name: 'Epoch' })
  await expect(epoch).toBeEnabled()
  const opening = await lab.getByRole('status').innerText()
  await epoch.press('ArrowRight')
  const before = await lab.getByRole('status').innerText()
  await lab.getByRole('slider', { name: 'Comparison rate' }).press('End')
  await expect(lab.getByRole('status')).not.toHaveText(before, {
    useInnerText: true,
  })
  await lab.getByRole('button', { name: 'Reset experiment' }).click()
  await expect(lab.getByRole('status')).toHaveText(opening, {
    useInnerText: true,
  })
})

test('save a velocity path, reflect off the wall and replay', async ({
  page,
}) => {
  await page.goto('/learn/animation-and-physics/position-velocity-and-time')
  const lab = page.locator('#experiment')
  const time = lab.getByRole('slider', { name: 'Time (s)' })
  await expect(time).toBeEnabled()
  await lab.getByRole('button', { name: 'Save path' }).click()
  await lab.getByRole('slider', { name: 'Horizontal (px/s)' }).press('End')
  await time.press('End')
  await expect(lab).toContainText('Δx 480 px')
  await expect(lab).toContainText('Δy -56 px')
  await lab.getByRole('button', { name: 'Replay' }).click()
  await lab.getByRole('button', { name: 'Pause' }).click()
  await lab.getByRole('button', { name: 'Reset experiment' }).click()
  await expect(lab).toContainText('100.0 px/s')
  await expect(time).toHaveValue('0')
})

const learningScenes = [
  {
    name: 'Robotics',
    path: '/learn/robotics/inspection-log',
    chunk: 'mission-labs',
    anchor: 'experiment',
    reset: 'Reset experiment',
  },
  {
    name: 'SVG',
    anchor: 'experiment',
    path: '/learn/machine-learning/perceptron',
    chunk: 'perceptron-controls',
    reset: 'Reset threshold',
  },
  {
    name: 'canvas',
    anchor: 'experiment',
    path: '/learn/animation-and-physics/position-velocity-and-time',
    chunk: 'velocity-lab',
    reset: 'Reset experiment',
  },
  {
    name: 'ship',
    path: '/learn/animation-and-physics/position-velocity-and-time',
    chunk: 'ship-thrust-lab',
    reset: 'Reset experiment',
    anchor: 'experiment-ship-thrust',
  },
  {
    name: 'ML',
    path: '/learn/machine-learning/convolutional-networks',
    chunk: 'ml-labs',
    reset: 'Reset experiment',
    anchor: 'experiment',
  },
  {
    name: 'backend',
    path: '/learn/software-engineering/node-workers-and-processes',
    chunk: 'backend',
    reset: 'Reset experiment',
    anchor: 'experiment',
  },
  {
    name: 'projection',
    path: '/learn/animation-and-physics/motion-3d-basics',
    chunk: 'projection',
    reset: 'Reset experiment',
    anchor: 'experiment',
  },
  {
    name: 'race',
    path: '/learn/animation-and-physics/motion-basic-animation-concepts',
    chunk: 'frame-timing-lab',
    reset: 'Reset experiment',
    anchor: 'experiment',
  },
]
for (const scene of learningScenes) {
  for (const fail of [false, true]) {
    test(`${scene.name} keeps the next paragraph anchored when its module ${fail ? 'fails' : 'arrives late'}`, async ({
      page,
    }) => {
      let release!: () => void
      const gate = new Promise<void>((resolve) => {
        release = resolve
      })
      const requested = page.waitForRequest(`**/${scene.chunk}-*.js`)
      await page.route(`**/${scene.chunk}-*.js`, async (route) => {
        await gate
        if (fail) await route.abort()
        else await route.continue()
      })
      const lab = page.locator('#' + scene.anchor)
      const paragraph = page
        .locator('#' + scene.anchor + ' + .learn-markdown p')
        .first()
      const position = () =>
        paragraph.evaluate(
          (element) => element.getBoundingClientRect().top + window.scrollY,
        )
      await page.goto(scene.path, { waitUntil: 'commit' })
      if (scene.name === 'projection') await lab.scrollIntoViewIfNeeded()
      await requested
      await expect(lab.getByRole('img')).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      const start = await position()
      release()
      if (fail) {
        await expect(lab.getByRole('alert')).toContainText('keep reading')
        await expect(paragraph).toBeVisible()
        expect(await position()).toBeCloseTo(start, 0)
        if (scene.name === 'ship') {
          const neighbor = page
            .locator('#experiment')
            .getByRole('slider', { name: 'Horizontal (px/s)' })
          await neighbor.press('End')
          await page.unroute(`**/${scene.chunk}-*.js`)
          await lab.getByRole('button', { name: 'Retry experiment' }).click()
          await expect(lab.getByRole('slider').first()).toBeEnabled()
          await expect(neighbor).toHaveValue('120')
        }
      } else {
        const control = lab.getByRole('slider').first()
        await expect(control).toBeEnabled()
        await page.evaluate(
          () =>
            new Promise<void>((resolve) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve()),
              ),
            ),
        )
        expect(await position()).toBeCloseTo(start, 0)
        await control.press('End')
        if (scene.name === 'canvas')
          await lab.getByRole('button', { name: 'Step 0.1 seconds' }).click()
        expect(await position()).toBeCloseTo(start, 0)
        await lab
          .getByRole('button', { name: scene.reset, exact: true })
          .click()
      }
      expect(await position()).toBeCloseTo(start, 0)
    })
  }
}

test('deep links reveal the lab and history restores the reading position', async ({
  page,
}) => {
  const url = '/learn/machine-learning/perceptron'
  await page.goto(url + '#experiment')
  const lab = page.locator('#experiment')
  await expect(lab.getByRole('slider')).toBeEnabled()
  await expect(lab).toBeInViewport()
  await page.goto(url)
  const next = page.locator('.learn-lesson-end a').last()
  await next.scrollIntoViewIfNeeded()
  await expect(next).toBeInViewport()
  const top = await next.evaluate((el) => el.getBoundingClientRect().top)
  await next.click()
  await expect(page).toHaveURL(/activation-functions$/)
  await page.goBack()
  await expect(lab.getByRole('slider')).toBeEnabled()
  await expect
    .poll(() => next.evaluate((el) => el.getBoundingClientRect().top))
    .toBeCloseTo(top, 0)
})

test('stream playback suspends outside the viewport and while hidden', async ({
  page,
}) => {
  await page.goto(software + '/node-streams-and-backpressure#experiment')
  const lab = page.locator('#experiment')
  const time = lab.getByRole('slider', { name: 'Time (s)' })
  const rate = lab.getByRole('slider', { name: 'Read (KiB/s)' })
  await expect(rate).toBeEnabled()
  await rate.press('End')
  await lab.getByRole('button', { name: 'Play', exact: true }).click()
  await expect.poll(() => time.inputValue()).not.toBe('0')
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect(lab).not.toBeInViewport()
  const frame = () =>
    page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    )
  await frame()
  await frame()
  const paused = await time.inputValue()
  await frame()
  await expect(time).toHaveValue(paused)
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      value: true,
    })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await lab.scrollIntoViewIfNeeded()
  await frame()
  await frame()
  await expect(time).toHaveValue(paused)
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden')
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(time).not.toHaveValue(paused)
  await expect(rate).toHaveValue('10')
})

test('the loss and gradient labs reproduce their worked examples and reset', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => localStorage.setItem('qd-theme', 'light'))
  const lab = page.locator('#experiment')
  await page.goto('/learn/machine-learning/loss-functions#experiment')
  const prediction = lab.getByRole('slider')
  await expect(prediction).toBeEnabled()
  await prediction.press('End')
  await expect(lab.getByRole('status')).toContainText('0.0417')
  await lab.getByRole('button', { name: 'Reset experiment' }).click()
  await expect(prediction).toHaveValue('0.56')
  await page.goto('/learn/machine-learning/gradient-descent#experiment')
  const step = lab.getByRole('button', { name: 'Take a step' })
  await step.click()
  await expect(lab.getByRole('status')).toContainText('Loss 3.240')
  const reset = lab.getByRole('button', { name: 'Reset gradient descent' })
  await reset.click()
  const rate = lab.getByRole('slider', { name: 'Learning rate' })
  await rate.press('End')
  await rate.press('ArrowLeft')
  await step.click()
  await expect(lab.getByRole('status')).toContainText('Loss 10.890')
  await reset.click()
  await expect(rate).toHaveValue('0.2')
})

test('subject rotation pauses on focus, hover and visibility changes until it is safe to advance', async ({
  page,
  isMobile,
}) => {
  await page.clock.install()
  await page.goto('/learn')
  const carousel = page.getByRole('region', { name: 'Explore Learn subjects' })
  const selected = carousel.locator('button[aria-current=true]')
  const pause = carousel.getByRole('button', { name: 'Pause rotation' })
  await expect(pause).toBeEnabled()
  const advance = async (name: string) => {
    await page.clock.fastForward(8500)
    await expect(selected).toHaveAccessibleName('Show ' + name)
  }
  await expect(carousel.locator('[aria-live="off"]')).toHaveCount(1)
  await advance('Software engineering')
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  await expect(page.locator('body')).toBeFocused()
  if (!isMobile) {
    await carousel.hover()
    await advance('Software engineering')
    await page.mouse.move(1, 1)
  }
  await pause.focus()
  await advance('Software engineering')
  await pause.press('Enter')
  await carousel.getByRole('button', { name: 'Resume rotation' }).blur()
  await advance('Software engineering')
  await carousel.getByRole('button', { name: 'Resume rotation' }).press('Enter')
  await advance('Animation and physics')
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {
      value: true,
      configurable: true,
    })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await advance('Animation and physics')
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden')
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await advance('Robotics')
  await advance('Machine learning')
  await carousel.getByRole('slider').press('End')
  await carousel.getByRole('slider').blur()
  await advance('Machine learning')
  await expect(
    carousel.getByRole('button', { name: 'Resume rotation' }),
  ).toBeVisible()
})

test('the compact scenes respond to the keyboard, reset and respect reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.install()
  await page.goto('/learn')
  const carousel = page.locator('.learn-carousel')
  await expect(carousel.getByRole('slider')).toBeEnabled()
  await page.clock.fastForward(10000)
  await expect(carousel.getByRole('button', { name: /rotation/ })).toHaveCount(
    0,
  )
  for (const [title, initial, key, result] of [
    ['Machine learning', 'Class 1', 'End', 'Class 0'],
    ['Software engineering', '2 pauses', 'Home', '0 pauses'],
    ['Animation and physics', '100 px off', 'Home', 'Hit!'],
    ['Robotics', '0.82 m ↓', 'End', 'Hover'],
  ]) {
    await carousel.getByRole('button', { name: 'Show ' + title }).click()
    const output = carousel.locator('[data-active=true] output')
    await expect(output).toHaveText(initial)
    const slider = carousel.locator('[data-active=true]').getByRole('slider')
    await expect(slider).toBeVisible()
    await slider.focus()
    await expect(slider).toBeFocused()
    await slider.press(key)
    if (title === 'Animation and physics') {
      for (let i = 0; i < 13; i++) await slider.press('ArrowRight')
    }
    await expect(output).toHaveText(result)
    await carousel.getByRole('button', { name: 'Reset experiment' }).click()
    await expect(output).toHaveText(initial)
  }
})

test('touch swipes change subjects while dragging a scene stays on the subject', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'touch device')
  await page.goto('/learn')
  const carousel = page.locator('.learn-carousel')
  await expect(carousel.getByRole('slider')).toBeEnabled()
  const cdp = await page.context().newCDPSession(page)
  async function gesture(selector: string, vertical = false) {
    const target = carousel.locator('[data-active=true] ' + selector)
    await target.scrollIntoViewIfNeeded()
    const rect = await target.boundingBox()
    if (!rect) throw new Error('Missing swipe target')
    for (let i = 0; i < 9; i++) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: i ? 'touchMove' : 'touchStart',
        touchPoints: [
          {
            x: rect.x + rect.width * (vertical ? 0.5 : 0.2 + 0.075 * i),
            y: rect.y + rect.height * 0.5 - (vertical ? i * 14 : 0),
          },
        ],
      })
    }
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    })
  }
  await gesture('svg.learn-drag')
  await expect(
    carousel.getByRole('slider', { name: 'Threshold' }),
  ).not.toHaveValue('0.5')
  await gesture('.learn-carousel-copy p')
  await expect(
    carousel.getByRole('heading', { name: 'Robotics' }),
  ).toBeVisible()
  await gesture('.learn-carousel-copy p', true)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
  await expect(
    carousel.getByRole('heading', { name: 'Robotics' }),
  ).toBeVisible()
})

test('the directory keeps its gutters and the offscreen carousel waits for the reader', async ({
  page,
  isMobile,
}) => {
  await page.setViewportSize({ width: isMobile ? 320 : 1280, height: 480 })
  await page.clock.install()
  await page.goto('/learn')
  const carousel = page.locator('.learn-carousel')
  const directory = page.getByRole('region', { name: 'Subjects', exact: true })
  const first = directory.getByRole('link').first()
  await expect(carousel.locator('[aria-live="off"]')).toHaveCount(1)
  await first.focus()
  await expect(first).toBeFocused()
  await first.blur()
  await page.evaluate(() =>
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: 'instant',
    }),
  )
  await expect(carousel).not.toBeInViewport()
  await expect(carousel.locator('[aria-live="polite"]')).toHaveCount(1)
  await page.clock.fastForward(10000)
  await expect(
    carousel.getByRole('heading', { name: 'Machine learning' }),
  ).toBeVisible()
  const frame = await carousel.boundingBox()
  const rows = await directory.getByRole('link').evaluateAll((links) =>
    links.map((link) => {
      const { x, width, height } = link.getBoundingClientRect()
      return { x, width, height }
    }),
  )
  for (const row of rows) {
    expect(row.x).toBe(frame!.x)
    expect(row.width).toBe(frame!.width)
    expect(row.height).toBeGreaterThanOrEqual(44)
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect(carousel.locator('[aria-live="off"]')).toHaveCount(1)
  await page.clock.fastForward(8500)
  await expect(
    carousel.getByRole('heading', { name: 'Software engineering' }),
  ).toBeVisible()
})

test('scene traces keep looping after selection and pause under the pointer', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'mouse hover')
  await page.goto('/learn')
  const carousel = page.locator('.learn-carousel')
  for (const [name, selector] of [
    ['Machine learning', '.learn-boundary'],
    ['Software engineering', '.learn-queue-bar'],
    ['Animation and physics', '.learn-flight'],
    ['Robotics', '.learn-rotor'],
  ]) {
    const dot = carousel.getByRole('button', { name: 'Show ' + name })
    await dot.click()
    const trace = carousel.locator('[data-active=true] ' + selector).first()
    await expect(trace).toHaveCSS('animation-iteration-count', 'infinite')
    await expect(trace).toHaveCSS('animation-play-state', 'running')
    await carousel.locator('[data-active=true] .learn-scene').hover()
    await expect(trace).toHaveCSS('animation-play-state', 'paused')
    await page.mouse.move(1, 1)
    await expect(trace).toHaveCSS('animation-play-state', 'running')
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(carousel.locator('.learn-flight')).toHaveCSS(
    'animation-name',
    'none',
  )
})

test('subject, path and lesson symbols are distinct and wrapped rows share a height', async ({
  page,
  isMobile,
}) => {
  await page.setViewportSize({ width: isMobile ? 320 : 1280, height: 800 })
  const icons = new Set<string>()
  const heights = new Set<number>()
  const directories = new Set(['/learn'])
  for (const path of directories) {
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)
    const rows = page.locator('.learn-rows li[data-page-reveal]')
    await expect(rows.first()).toBeVisible()
    for (const entry of await rows.evaluateAll((items) =>
      items.map((item) => ({
        href: item.querySelector('a')!.pathname,
        icon: item.querySelector('.learn-row-icon[aria-hidden="true"]')
          ?.innerHTML,
        height: item.clientHeight,
        overflow: item.scrollWidth > item.clientWidth,
      })),
    )) {
      expect(entry.icon).toBeTruthy()
      expect(entry.overflow).toBe(false)
      if (
        (entry.href.split('/').length === 3 &&
          entry.href !== '/learn/resources') ||
        entry.href.includes('/topics/')
      )
        directories.add(entry.href)
      icons.add(entry.icon!)
      heights.add(entry.height)
    }
  }
  expect(icons.size).toBe(155)
  expect(heights.size).toBe(1)
})

test('lesson disclosures follow history and allow closing every section', async ({
  page,
  isMobile,
}) => {
  await page.goto('/learn/machine-learning/generalization')
  const mobile = page.locator('.learn-mobile-lessons > summary')
  const menu = page.locator(
    isMobile ? '.learn-mobile-lessons nav' : '.learn-lesson-rail',
  )
  const open = menu.locator('.learn-rail-section[open] > summary')
  async function checkCurrent(title: string) {
    // The URL and active link can update while the destination lab is loading.
    // Wait for the article itself before issuing the next history navigation.
    await expect(page.locator('article h1')).toHaveText(
      page.url().endsWith('/perceptron')
        ? 'How a perceptron makes a decision'
        : 'Check whether learning generalizes',
    )
    await expect(menu.locator('[aria-current="page"]')).toHaveAttribute(
      'href',
      new URL(page.url()).pathname,
    )
    if (isMobile) {
      await expect(menu).toBeHidden()
      await mobile.press('Enter')
    }
    await expect(open).toHaveText([title])
    await expect(menu.locator('[aria-current="page"]')).toBeVisible()
  }
  await checkCurrent('How models learn')
  const first = menu.locator('.learn-rail-section > summary').first()
  await first.press('Enter')
  await expect(open).toHaveText(['From a single decision to a network'])
  await first.press('Space')
  await expect(open).toHaveCount(0)
  await first.press('Enter')
  await menu
    .getByRole('link', { name: 'How a perceptron makes a decision' })
    .click()
  await expect(page).toHaveURL(/perceptron$/)
  await checkCurrent('From a single decision to a network')
  await page.goBack()
  await expect(page).toHaveURL(/generalization$/)
  await checkCurrent('How models learn')
  await page.goForward()
  await expect(page).toHaveURL(/perceptron$/)
  await checkCurrent('From a single decision to a network')
})

test('Learn closing invites a reader into a path, lesson and related lab', async ({
  page,
}) => {
  const action = page.locator('#learn-next a')
  await page.goto('/learn')
  await expect(page.locator('#learn-next')).toHaveCSS('border-top-width', '1px')
  await expect(action).toHaveAttribute(
    'href',
    '/learn/machine-learning/perceptron#experiment',
  )
  await page.goto('/learn/machine-learning')
  for (const path of [
    'topics/neural-networks',
    'perceptron',
    'gradient-descent#experiment',
  ]) {
    const href = '/learn/machine-learning/' + path
    await expect(action).toHaveAttribute('href', href)
    await action.click()
    await expect(page).toHaveURL(href)
  }
  await expect(page.locator('#experiment')).toBeInViewport()
  await expect(action).toHaveAttribute(
    'href',
    '/learn/machine-learning/perceptron#experiment',
  )
})

test('revisiting a figure preserves the reader’s input and respects reduced motion', async ({
  page,
}) => {
  await page.goto('/learn/machine-learning/perceptron#experiment')
  const lab = page.locator('#experiment')
  const slider = lab.getByRole('slider')
  await expect(slider).toBeEnabled()
  await slider.press('ArrowRight')
  const value = await slider.inputValue()
  await page.locator('#learn-next').scrollIntoViewIfNeeded()
  await expect(lab).not.toBeInViewport()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await lab.scrollIntoViewIfNeeded()
  await expect(slider).toHaveValue(value)
  const caption = lab.locator('figcaption[data-page-reveal]')
  await expect(caption).toHaveCSS('opacity', '1')
  await expect(caption).toHaveCSS('transform', 'none')
})

test('frame timing compares distance at the same instant', async ({ page }) => {
  await page.goto(
    '/learn/animation-and-physics/motion-basic-animation-concepts#experiment',
  )
  const lab = page.locator('#experiment')
  const time = lab.getByRole('slider', { name: 'Time (s)' })
  await expect(time).toBeEnabled()
  await time.press('End')
  await expect(lab).toContainText('Gap180 px')
  await lab.getByRole('button', { name: '60 fps' }).click()
  await expect(lab).toContainText('Gap0 px')
  const stall = lab.getByRole('button', { name: /Drop frames/ })
  await stall.click()
  await expect(lab).toContainText('Dropped24')
  await expect(lab).toContainText('Gap48 px')
  await lab.getByRole('button', { name: 'Replay' }).click()
  await lab.getByRole('button', { name: 'Pause' }).click()
  await lab.getByRole('button', { name: 'Reset experiment' }).click()
  await expect(time).toHaveValue('0')
  await expect(lab.getByRole('button', { name: '30 fps' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('the two velocity experiments replay and reset independently', async ({
  page,
}) => {
  await page.goto(
    '/learn/animation-and-physics/position-velocity-and-time#experiment-ship-thrust',
  )
  const ship = page.locator('#experiment-ship-thrust')
  const launch = page.locator('#experiment')
  const angle = ship.getByRole('slider', { name: 'Heading (°)' })
  const time = ship.getByRole('slider', { name: 'Time (s)' })
  const horizontal = launch.getByRole('slider', { name: 'Horizontal (px/s)' })
  await expect(angle).toBeEnabled()
  await expect(ship).toBeInViewport()
  const after = page
    .locator('#experiment-ship-thrust + .learn-markdown p')
    .first()
  const top = () =>
    after.evaluate((el) => el.getBoundingClientRect().top + scrollY)
  const start = await top()
  await time.press('End')
  await expect(ship).toContainText('Vertical-90 px/s')
  await ship.getByRole('button', { name: 'Replay' }).click()
  await ship.getByRole('button', { name: 'Pause' }).click()
  await angle.press('Home')
  await time.press('End')
  await expect(ship).toContainText('Horizontal-30 px/s')
  await horizontal.press('End')
  await launch.getByRole('button', { name: 'Save path' }).click()
  await ship.getByRole('button', { name: 'Reset experiment' }).click()
  await expect(horizontal).toHaveValue('120')
  await expect(
    launch.getByRole('button', { name: 'Clear saved path' }),
  ).toBeVisible()
  await expect(angle).toHaveValue('-90')
  await time.press('End')
  await launch.getByRole('button', { name: 'Reset experiment' }).click()
  await expect(time).toHaveValue('4')
  expect(await top()).toBeCloseTo(start, 0)
})

test('published catalog experiment coverage', async ({
  page,
  isMobile,
}, testInfo) => {
  test.skip(isMobile, 'The published catalog is shared across devices')
  test.setTimeout(150_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/learn')
  await expect(page.locator('header a[href="/learn"]')).toHaveCount(0)
  const report = await page.evaluate(async () => {
    const pages = new Set(['/learn'])
    const lessons: { path: string; labs: string[] }[] = []
    for (const path of pages) {
      const response = await fetch(path)
      if (!response.ok) throw new Error('Failed to load ' + path)
      const doc = new DOMParser().parseFromString(
        await response.text(),
        'text/html',
      )
      if (doc.querySelector('meta[name=robots][content*="noindex"]'))
        throw new Error('Unexpected noindex at ' + path)
      const rows = doc.querySelectorAll<HTMLAnchorElement>('.learn-row')
      if (rows.length) {
        for (const link of rows) pages.add(link.pathname)
        continue
      }
      if (path === '/learn/resources') {
        if (
          doc.querySelectorAll('.guidance-section a[href^="https://"]')
            .length !== 3
        )
          throw new Error('Missing resource links in server HTML')
        continue
      }
      if (!doc.querySelector('article.learn-lesson'))
        throw new Error('Missing lesson ' + path)
      const labs = Array.from(
        doc.querySelectorAll<HTMLElement>('article .learn-experiment'),
        (lab, i) => {
          const id = lab.dataset.experiment
          const anchor = i === 0 ? 'experiment' : 'experiment-' + id
          if (
            !id ||
            lab.id !== anchor ||
            doc.querySelectorAll('#' + anchor).length !== 1 ||
            !lab.querySelector('.learn-lab-frame')
          )
            throw new Error('Invalid experiment at ' + path)
          return id
        },
      )
      // A streamed Suspense segment can arrive outside its final parent.
      if (doc.querySelectorAll('.learn-figure').length < labs.length)
        throw new Error('Missing server-rendered figure at ' + path)
      lessons.push({ path, labs })
    }
    const sitemap = new DOMParser().parseFromString(
      await (await fetch('/sitemap.xml')).text(),
      'application/xml',
    )
    const indexed = new Set(
      Array.from(
        sitemap.querySelectorAll('loc'),
        (node) => new URL(node.textContent!).pathname,
      ).filter((path) => path === '/learn' || path.startsWith('/learn/')),
    )
    for (const path of pages) {
      if (!indexed.delete(path)) throw new Error('Missing sitemap URL ' + path)
    }
    if (indexed.size)
      throw new Error(
        'Unlisted Learn URLs in sitemap ' + [...indexed].join(', '),
      )
    return lessons
  })
  const missing = report
    .filter((row) => !row.labs.length)
    .map((row) => row.path)

  const total = report.reduce((n, row) => n + row.labs.length, 0)
  await testInfo.attach('learn-coverage.json', {
    body: JSON.stringify(report, null, 2),
    contentType: 'application/json',
  })
  console.log(
    `Learn coverage: ${report.length - missing.length}/${report.length} articles, ${total} experiments, ${missing.length} uncovered`,
  )
  expect(missing).toEqual([])
  expect(report.length).toBeGreaterThan(0)
  const registered = new Set<string>(learnExperimentIds)
  for (const { path, labs } of report) {
    for (const [index, id] of labs.entries()) {
      expect(registered.has(id), path + '#' + id).toBe(true)
      const anchor = index ? 'experiment-' + id : 'experiment'
      // Test each deep link on entry. A fragment-only goto reuses the previous
      // document and can race its initial scroll restoration during hydration.
      if (index) await page.goto('about:blank')
      await page.goto(path + '#' + anchor)
      const lab = page.locator('#' + anchor)
      await expect(lab).toHaveAttribute('data-experiment', id)
      await expect(lab).toBeInViewport()
      await expect(lab.locator('.learn-figure').first()).toBeVisible()
      await expect(
        lab.locator('input:enabled,button:enabled').first(),
      ).toBeVisible()
    }
  }
  for (const subject of new Set(report.map((row) => row.path.split('/')[2]))) {
    const articles = report.filter((row) => row.path.split('/')[2] === subject)
    console.log(
      subject,
      articles.length,
      'articles',
      articles.flatMap((row) => row.labs).length,
      'experiments',
    )
  }
})

for (const [path, count] of [
  ['motion-in-typescript', 7],
  ['simulation', 8],
  ['graphics', 7],
  ['spatial-simulation', 8],
  ['advanced-graphics', 6],
] as const) {
  test(
    'physics controls change the scene and reset in ' + path,
    async ({ page, isMobile }) => {
      test.setTimeout(60_000)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript(
        (theme) => localStorage.setItem('qd-theme', theme),
        isMobile ? 'dark' : 'light',
      )
      if (isMobile) await page.setViewportSize({ width: 320, height: 780 })
      await page.goto('/learn/animation-and-physics/topics/' + path)
      const links = await page
        .locator('.learn-row')
        .evaluateAll((rows) =>
          rows.map((row) => (row as HTMLAnchorElement).pathname),
        )
      let checked = 0
      for (const href of links) {
        await page.goto(href)
        await expect(page.locator('#experiment')).toBeVisible()
        await page.evaluate(() => document.fonts.ready)
        const sections = await page.locator('.learn-experiment').all()
        if (sections.length > 1) {
          const values: string[] = []
          for (const section of sections) {
            await section.scrollIntoViewIfNeeded()
            const input = section.getByRole('slider').first()
            await expect(input).toBeEnabled()
            const start = await input.inputValue()
            await input.press('End')
            if ((await input.inputValue()) === start) await input.press('Home')
            expect(await input.inputValue(), href).not.toBe(start)
            values.push(await input.inputValue())
          }
          await page.locator('#learn-next').scrollIntoViewIfNeeded()
          for (const [i, section] of sections.entries()) {
            await expect(section).not.toBeInViewport()
            await section.scrollIntoViewIfNeeded()
            await expect(section.getByRole('slider').first()).toHaveValue(
              values[i],
            )
            await section
              .getByRole('button', { name: 'Reset experiment' })
              .click()
            await page.locator('#learn-next').scrollIntoViewIfNeeded()
          }
        }
        for (const lab of await page.locator('.physics-lab').all()) {
          await lab.scrollIntoViewIfNeeded()
          const slider = lab.getByRole('slider').first()
          await expect(slider).toBeEnabled()
          const scene = lab.locator('.learn-launch')
          const original = await scene.innerHTML()
          const measure = () =>
            lab.evaluate((el) => [
              el.clientHeight,
              el.scrollWidth - el.clientWidth,
            ])
          const [height, overflow] = await measure()
          expect(overflow, href).toBe(0)
          await slider.press('Home')
          if ((await scene.innerHTML()) === original) await slider.press('End')
          expect(await scene.innerHTML(), href).not.toBe(original)
          expect(await measure(), href).toEqual([height, 0])
          await lab.getByRole('button', { name: 'Reset experiment' }).click()
          expect(await scene.innerHTML(), href).toBe(original)
          checked++
        }
      }
      expect(checked).toBe(count)
    },
  )
}

test('A* supports painting walls with keyboard and pointer', async ({
  page,
}) => {
  await page.goto(
    '/learn/animation-and-physics/advanced-pathfinding#experiment',
  )
  const lab = page.locator('#experiment')
  const grid = lab.getByRole('application')
  await expect(lab.getByRole('slider').first()).toBeEnabled()
  const scene = () => grid.innerHTML()
  const start = await scene()
  await grid.press('Space')
  expect(await scene()).not.toBe(start)
  await lab.getByRole('button', { name: 'Reset experiment' }).click()
  expect(await scene()).toBe(start)
  await grid.click({ position: { x: 50, y: 45 } })
  expect(await scene()).not.toBe(start)
})

test('client navigation commits both figures together after a delayed module', async ({
  page,
}) => {
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/integration-*.js', async (route) => {
    await gate
    await route.continue()
  })
  // A click before the directory has hydrated follows the native document link.
  await page.goto('/learn/animation-and-physics/topics/spatial-simulation', {
    waitUntil: 'networkidle',
  })
  const requested = page.waitForRequest('**/integration-*.js')
  const link = page.locator(
    '.learn-row[href$="/advanced-numerical-integration"]',
  )
  await link.click({ noWaitAfter: true })
  await requested
  try {
    await expect(page.locator('article.learn-lesson')).toHaveCount(0)
  } finally {
    release()
  }
  await expect(page.locator('.physics-lab')).toHaveCount(2)
  const next = page.locator('#experiment-motion-rope + .learn-markdown')
  const top = () =>
    next.evaluate((el) => el.getBoundingClientRect().top + scrollY)
  const before = await top()
  const time = page
    .locator('#experiment-motion-rope')
    .getByRole('slider', { name: 'Time (s)' })
  await time.press('End')
  expect(await top()).toBeCloseTo(before, 0)
})

for (const path of [
  'machine-learning/topics/neural-networks-with-python',
  'machine-learning/topics/deep-learning',
  'software-engineering/topics/frontend-and-mobile/react',
  'software-engineering/topics/frontend-and-mobile/react-native',
  'software-engineering/topics/backend-services/node-and-hono',
  'software-engineering/topics/backend-services/python-and-fastapi',
  'software-engineering/topics/applied-ai/ai-engineering',
  'software-engineering/topics/applied-ai/langchain-and-langgraph',
]) {
  test(
    'interactive examples respond and reset in ' + path,
    async ({ page }) => {
      test.setTimeout(60000)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('/learn/' + path)
      const links = await page
        .locator('.learn-row')
        .evaluateAll((rows) =>
          rows.map((row) => (row as HTMLAnchorElement).pathname),
        )
      expect(links.length).toBeGreaterThan(0)
      const inputs: Record<string, string> = {
        'fastapi-service-boundaries': '{"name":"Pen","stock":3}',
        'ai-model-boundaries':
          '{"destination":"documentation","topic":"cursor"}',
        'langchain-runnables-and-output':
          '{"category":"other","priority":3,"summary":"Review"}',
        'langchain-tools-and-agents': 'A-200',
      }
      for (const href of links) {
        const id = href.split('/').pop()!
        if (id === 'node-streams-and-backpressure') continue
        await page.goto(href)
        const extra = page.locator('section[id^="experiment-"]')
        if (await extra.count()) {
          const primary = page.locator('#experiment')
          const state = () =>
            extra.evaluate(
              (el) =>
                el.querySelector('.learn-launch')!.innerHTML +
                (el.querySelector('.software-result')?.textContent ?? ''),
            )
          const reset = extra.getByRole('button', { name: 'Reset experiment' })
          await expect(reset).toBeEnabled()
          await page.evaluate(() => document.fonts.ready)
          const measure = () =>
            extra.evaluate((el) => [
              el.clientHeight,
              el.scrollWidth - el.clientWidth,
            ])
          const [height] = await measure()
          const initial = await state()
          const slider = extra.getByRole('slider').first()
          if (await slider.count()) {
            await slider.press('Home')
            if ((await state()) === initial) await slider.press('End')
          } else if (await extra.getByRole('textbox').count())
            await extra.getByRole('textbox').fill('Review')
          else
            await extra
              .getByRole('button', { name: 'Save', exact: true })
              .click()
          const changed = await state()
          expect(changed, href).not.toBe(initial)
          expect(await measure(), href).toEqual([height, 0])
          await page.locator('#learn-next').scrollIntoViewIfNeeded()
          await expect(extra).not.toBeInViewport()
          await primary
            .getByRole('button', { name: 'Reset experiment' })
            .click()
          await extra.scrollIntoViewIfNeeded()
          expect(await state(), href).toBe(changed)
          await reset.click()
          expect(await state(), href).toBe(initial)
        }
        if (id === 'ai-hybrid-retrieval') continue
        const lab = page.locator('#experiment .learn-stage')
        const reset = lab.getByRole('button', { name: 'Reset experiment' })
        await expect(reset).toBeEnabled()
        await page.evaluate(() => document.fonts.ready)
        const state = () =>
          lab.evaluate(
            (el) =>
              el.querySelector('.learn-launch')!.innerHTML +
              (el.querySelector('.software-result')?.textContent ?? ''),
          )
        const measure = () =>
          lab.evaluate((el) => [
            el.clientHeight,
            el.scrollWidth - el.clientWidth,
          ])
        const [height] = await measure()
        const initial = await state()
        const action = lab
          .locator('.software-actions button:not([aria-label])')
          .first()
        const slider = lab.getByRole('slider').first()
        if (id === 'react-components-and-state')
          await lab.getByRole('button', { name: 'Reverse' }).click()
        else if (id === 'react-native-virtualized-list-state') {
          await slider.press('End')
          await slider.press('Home')
          await expect(lab.getByRole('status')).toContainText('empty draft')
          await lab.getByRole('button', { name: 'By ID' }).click()
          await expect(lab.getByRole('status')).toContainText('has its draft')
        } else if (inputs[id]) await lab.getByRole('textbox').fill(inputs[id])
        else if (await action.count()) await action.click()
        else if (await slider.count()) {
          await slider.press('Home')
          if ((await state()) === initial) await slider.press('End')
        } else await lab.locator('button[aria-pressed=false]').first().click()
        expect(await state(), href).not.toBe(initial)
        expect(await measure(), href).toEqual([height, 0])
        await reset.click()
        expect(await state(), href).toBe(initial)
      }
    },
  )
}

test('activation and propagation examples update their readings', async ({
  page,
}) => {
  for (const id of [
    'activation-functions',
    'forward-propagation',
    'backpropagation',
  ]) {
    await page.goto('/learn/machine-learning/' + id)
    const lab = page.locator('#experiment')
    const slider = lab.getByRole('slider')
    await expect(slider).toBeEnabled()
    const readings = lab.getByRole('status')
    const initial = await readings.allTextContents()
    await slider.press('End')
    await expect.poll(() => readings.allTextContents()).not.toEqual(initial)
    await lab.getByRole('button', { name: /reset/i }).click()
    await expect.poll(() => readings.allTextContents()).toEqual(initial)
  }
})

test('the projection module waits for the server figure to approach the viewport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 440 })
  const requests: string[] = []
  page.on('request', (request) => {
    if (/\/projection-.*\.js/.test(request.url())) requests.push(request.url())
  })
  await page.goto('/learn/animation-and-physics/motion-3d-basics')
  const lab = page.locator('#experiment')
  await expect(lab.getByRole('img')).toBeVisible()
  await expect(lab).not.toBeInViewport()
  await page.waitForLoadState('networkidle')
  expect(requests).toHaveLength(0)
  await lab.scrollIntoViewIfNeeded()
  const depth = lab.getByRole('slider').first()
  await expect(depth).toBeEnabled()
  expect(requests).toHaveLength(1)
  await depth.press('End')
  await expect(depth).toHaveValue('600')
})

test('touch changes the convolution window and resets it in both themes', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'touch device')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const theme of ['light', 'dark']) {
    await page.goto('/learn')
    await page.evaluate((t) => localStorage.setItem('qd-theme', t), theme)
    await page.goto('/learn/machine-learning/convolutional-networks#experiment')
    expect(
      await page.evaluate(
        () => document.documentElement.dataset.theme ?? 'dark',
      ),
    ).toBe(theme)
    const lab = page.locator('#experiment')
    const column = lab.getByRole('slider', { name: 'Column' })
    await expect(column).toBeEnabled()
    await lab.getByRole('img').tap({ position: { x: 22, y: 40 } })
    await expect(column).toHaveValue('0')
    await lab.getByRole('button', { name: 'Reset experiment' }).tap()
    await expect(column).toHaveValue('1')
  }
})

test('Robotics compares power traces and preserves velocity through a hover correction', async ({
  page,
  isMobile,
  request,
}) => {
  await page.setViewportSize({ width: isMobile ? 320 : 1280, height: 840 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  if (isMobile)
    await page.addInitScript(() => localStorage.setItem('qd-theme', 'light'))
  await page.goto('/learn')
  const rows = page.locator('.learn-rows .learn-row')
  await expect(rows.nth(-2)).toHaveAttribute('href', '/learn/robotics')
  await expect(rows.last()).toHaveAttribute('href', '/learn/resources')
  await rows.nth(-2).click()
  await expect(page).toHaveURL('/learn/robotics')
  await expect(page.locator('meta[name=robots]')).toHaveAttribute(
    'content',
    'max-image-preview:large',
  )
  for (const url of ['/sitemap.xml', '/llms.txt']) {
    const index = await (await request.get(url)).text()
    for (const entry of [
      'topics/electronics-essentials',
      'rover-power',
      'inspection-log',
    ])
      expect(index).toContain('/learn/robotics/' + entry)
  }
  await expect(page.locator('.learn-experiment')).toHaveCount(0)
  await page
    .locator('.learn-row')
    .filter({ hasText: 'Electronics essentials' })
    .click()
  await expect(page).toHaveURL('/learn/robotics/topics/electronics-essentials')
  await page
    .locator('.learn-row')
    .filter({ hasText: 'Why does the rover restart?' })
    .click()
  await expect(page).toHaveURL('/learn/robotics/rover-power')
  const rail = page.locator(
    isMobile ? '.learn-mobile-lessons' : '.learn-lesson-rail',
  )
  if (isMobile) await rail.locator('summary').click()
  await expect(rail.locator('[aria-current=page]')).toHaveText(
    'Why does the rover restart?',
  )
  if (isMobile) await rail.locator('summary').click()
  const rover = page.locator('[data-experiment=rover-power]')
  const flight = page.locator('[data-experiment=quadcopter-hover]')
  const height = async () =>
    page
      .locator('.learn-figure')
      .evaluateAll((nodes) => nodes.map((el) => el.clientHeight))
  await expect(rover.getByRole('slider').first()).toBeEnabled()
  await page.evaluate(() => document.fonts.ready)
  await expect(
    page.locator('[data-experiment=capacitor-pulse] .learn-figure'),
  ).toBeVisible()
  const roverHeight = await height()
  const resistance = rover.getByRole('slider', { name: /Series resistance/ })
  await rover.getByRole('button', { name: 'Pin trace' }).click()
  await resistance.press('PageDown')
  for (let i = 0; i < 9; i++) await resistance.press('ArrowLeft')
  await expect(resistance).toHaveValue('0.25')
  await expect(rover.getByRole('img')).toContainText('Pinned 0.40 Ω')
  await expect(rover.getByRole('status')).toContainText('Exactly on the line')
  await resistance.press('ArrowRight')
  await expect(rover.getByRole('status')).toContainText('trips')
  await rover.getByRole('button', { name: 'Reset experiment' }).click()
  await expect(resistance).toHaveValue('0.4')
  expect(await height()).toEqual(roverHeight)
  await page
    .getByRole('navigation', { name: 'Lesson navigation' })
    .getByRole('link', { name: 'Why does the button trigger twice?' })
    .click()
  await page
    .getByRole('navigation', { name: 'Lesson navigation' })
    .getByRole('link', { name: 'How does light become a number?' })
    .click()
  await page
    .getByRole('navigation', { name: 'Lesson navigation' })
    .getByRole('link', { name: 'Motors and feedback' })
    .click()
  await expect(page).toHaveURL('/learn/robotics/topics/motors-and-feedback')
  await expect(page.locator('.learn-row')).toHaveCount(5)
  await page.locator('.learn-row').last().click()
  await expect(page).toHaveURL('/learn/robotics/wheel-feedback')
  await page
    .getByRole('navigation', { name: 'Lesson navigation' })
    .getByRole('link', { name: 'Mobile robots' })
    .click()
  await expect(page).toHaveURL('/learn/robotics/topics/mobile-robots')
  await expect(page.locator('.learn-row')).toHaveCount(5)
  await page.locator('.learn-row').last().click()
  await expect(page).toHaveURL('/learn/robotics/heading-fusion')
  await page
    .getByRole('navigation', { name: 'Lesson navigation' })
    .getByRole('link', { name: 'Perception and navigation' })
    .click()
  await expect(page).toHaveURL(
    '/learn/robotics/topics/perception-and-navigation',
  )
  await expect(page.locator('.learn-row')).toHaveCount(5)
  await page.locator('.learn-row').last().click()
  await expect(page).toHaveURL('/learn/robotics/path-tracking')
  await page
    .getByRole('navigation', { name: 'Lesson navigation' })
    .getByRole('link', { name: 'Quadcopter flight' })
    .click()
  await expect(page).toHaveURL('/learn/robotics/topics/quadcopter-flight')
  await expect(page.locator('.learn-row')).toHaveCount(5)
  await page
    .locator('.learn-row')
    .filter({ hasText: 'Can you hold a hover?' })
    .click()
  await expect(page).toHaveURL('/learn/robotics/quadcopter-hover')
  await expect(flight.getByRole('slider').first()).toBeEnabled()
  if (isMobile) await rail.locator('summary').click()
  await expect(rail.locator('[aria-current=page]')).toHaveText(
    'Can you hold a hover?',
  )
  if (isMobile) await rail.locator('summary').click()
  const initial = await height()
  const stats = flight.locator('.learn-motion-stats')
  async function trial(name: string, position: string, velocity: string) {
    const button = flight.getByRole('button', { name, exact: true })
    if (isMobile) await button.tap()
    else await button.click()
    await expect(flight.getByRole('button', { name: 'Replay' })).toBeVisible()
    await expect(stats).toContainText(position + ' m')
    await expect(stats).toContainText(velocity + ' m/s')
    expect(await height()).toEqual(initial)
  }
  await trial('Add camera', '−0.82', '−1.635')
  await trial('Match weight', '−2.45', '−1.635')
  await trial('Brake', '−3.27', '0.000')
  await trial('Match weight', '−3.27', '0.000')
  await trial('Hover from rest', '0.00', '0.000')
  await flight.getByRole('button', { name: 'Reset experiment' }).click()
  await expect(stats).toContainText('9.810 N')
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
})

test('the original robotics bookmarks open the corresponding article experiments', async ({
  page,
}) => {
  for (const [hash, slug] of [
    ['rover', 'rover-power'],
    ['hover', 'quadcopter-hover'],
  ]) {
    await page.goto('/learn/robotics#' + hash)
    await expect(page).toHaveURL('/learn/robotics/' + slug + '#experiment')
    await expect(page.locator('article #experiment')).toBeInViewport()
  }
})

async function roboticsBench(page: Page, isMobile: boolean) {
  await page.setViewportSize({ width: isMobile ? 320 : 1280, height: 840 })
  if (isMobile)
    await page.addInitScript(() => localStorage.setItem('qd-theme', 'light'))
  const article = async (slug: string) => {
    await page.goto('/learn/robotics/' + slug + '#experiment')
    await page.evaluate(() => document.fonts.ready)
    await expect(
      page.locator('#experiment button:enabled').first(),
    ).toBeVisible()
  }
  async function lab(id: string) {
    const frame = page.locator('[data-experiment="' + id + '"]')
    await frame.scrollIntoViewIfNeeded()
    const stats = frame.locator('.learn-motion-stats')
    const initial = await stats.innerText()
    const size = () =>
      frame.evaluate((el) => [el.clientHeight, el.scrollWidth, el.clientWidth])
    const before = await size()
    expect(before[1]).toBe(before[2])
    async function press(name: string) {
      const button = frame.getByRole('button', { name, exact: true })
      if (isMobile) await button.tap()
      else await button.click()
      expect(await size()).toEqual(before)
    }
    return {
      frame,
      stats,
      press,
      slider: frame.getByRole('slider').first(),
      async reset() {
        await press('Reset experiment')
        expect(await stats.innerText()).toBe(initial)
      },
    }
  }

  async function point(frame: Locator, x: number, y: number) {
    const plot = frame.locator('.learn-launch svg')
    await plot.scrollIntoViewIfNeeded()
    const box = (await plot.boundingBox())!
    const position = { x: (box.width * x) / 560, y: (box.height * y) / 278 }
    if (isMobile) await plot.tap({ position })
    else await plot.click({ position })
  }
  return { article, lab, point }
}

test('electronics bench reproduces each reading and resets independent experiments', async ({
  page,
  isMobile,
}) => {
  const { article, lab } = await roboticsBench(page, isMobile)
  await article('led-circuit')
  const led = await lab('led-circuit')
  await led.press('Close switch')
  await expect(led.stats).toContainText('10 mA')
  await led.press('Flip LED')
  await expect(led.stats).toContainText('0 mA')
  await led.reset()

  await article('measuring-current')
  const meter = await lab('measuring-current')
  await meter.press('In series · A')
  await expect(meter.frame.getByRole('img')).toContainText('10.0 mA')
  for (let i = 0; i < 10; i++) await meter.slider.press('ArrowRight')
  await expect(meter.stats).toContainText('25.0 mW')
  await meter.reset()

  await article('voltage-divider')
  const probe = await lab('voltage-divider')
  await probe.press('Return')
  await expect(probe.stats).toContainText('0.00 V')
  await probe.press('Input')
  await expect(probe.stats).toContainText('5.00 V')
  const load = await lab('divider-load')
  await load.press('Connect load')
  await expect(load.stats).toContainText('1.67 V')
  await probe.frame.scrollIntoViewIfNeeded()
  await expect(probe.stats).toContainText('5.00 V')
  await probe.reset()
  await expect(load.stats).toContainText('1.67 V')
  await load.reset()

  await article('rover-power')
  const buffer = await lab('capacitor-pulse')
  await expect(buffer.stats).toContainText('4.637 V')
  await buffer.slider.press('End')
  await expect(buffer.stats).toContainText('Reset')
  await buffer.frame.getByRole('slider').last().press('Home')
  await expect(buffer.stats).toContainText('4.200 V')
  await buffer.reset()

  await article('button-bounce')
  const bounce = await lab('button-bounce')
  await bounce.press('Float input')
  await expect(bounce.frame.getByRole('status')).toContainText('noise')
  await bounce.press('Add pull-up')
  for (let i = 0; i < 5; i++) await bounce.slider.press('ArrowRight')
  await expect(bounce.stats).toContainText('Presses2')
  await bounce.press('Replay')
  await expect(
    bounce.frame.getByRole('button', { name: 'Pause' }),
  ).toBeVisible()
  await bounce.slider.press('End')
  await expect(bounce.stats).toContainText('Presses1')
  await bounce.reset()

  await article('light-sensor')
  const light = await lab('light-sensor')
  await light.slider.press('ArrowLeft')
  await expect(light.stats).toContainText('100 (4)')
  await light.slider.press('Home')
  await expect(light.stats).toContainText('111 (7)')
  await light.press('3.3 V ref')
  await expect(light.frame.getByRole('status')).toContainText('exceeds')
  await light.reset()
})

test('motor experiments connect drive, encoder readings and feedback without moving the article', async ({
  page,
  isMobile,
}) => {
  const { article, lab } = await roboticsBench(page, isMobile)
  await article('motor-switch')
  const winding = await lab('motor-switch')
  await winding.press('Before')
  await expect(winding.stats).toContainText('Diode0.00 A')
  await winding.press('At zero')
  await expect(winding.stats).toContainText('Diode2.00 A')
  await winding.slider.press('End')
  await expect(winding.stats).toContainText('0.04 A')
  await winding.reset()

  await article('motor-bridge')
  const bridge = await lab('motor-bridge')
  await bridge.press('Reverse')
  await bridge.slider.press('End')
  await expect(bridge.stats).toContainText('−6 V')
  await bridge.press('Coast')
  await bridge.slider.press('End')
  await expect(bridge.stats).toContainText('15.8 rpm')
  await bridge.press('Brake')
  await bridge.slider.press('End')
  await expect(bridge.stats).toContainText('0.0 rpm')
  const pwm = await lab('motor-pwm')
  await pwm.slider.press('Home')
  await expect(pwm.stats).toContainText('Wheel0 rpm')
  await pwm.slider.press('End')
  await expect(pwm.stats).toContainText('80 rpm')
  await expect(bridge.stats).toContainText('Brake')
  await pwm.reset()
  await bridge.reset()

  await article('motor-gearing')
  const hill = await lab('motor-gearing')
  await expect(hill.stats).toContainText('100.5 rpm')
  await hill.frame.getByRole('slider', { name: 'Gear reduction' }).press('Home')
  await expect(hill.stats).toContainText('2.00 A')
  await expect(hill.stats).toContainText('0.00 W')
  await hill.slider.press('Home')
  await expect(hill.stats).toContainText('1.80 W')
  await hill.reset()

  await article('wheel-encoder')
  const encoder = await lab('wheel-encoder')
  await encoder.frame
    .getByRole('slider', { name: 'Window number' })
    .press('ArrowRight')
  await expect(encoder.stats).toContainText('Estimate30 rpm')
  await encoder.frame.getByRole('slider', { name: 'Window (ms)' }).press('End')
  await expect(encoder.stats).toContainText('Estimate18 rpm')
  await encoder.reset()

  await article('wheel-feedback')
  const pid = await lab('wheel-feedback')
  await pid.frame.getByRole('slider', { name: 'I gain' }).press('Home')
  await expect(pid.frame.getByRole('status')).toContainText(
    'steady speed error',
  )
  await pid.slider.press('End')
  await pid.frame.getByRole('slider', { name: 'D gain' }).press('ArrowRight')
  const saved = await pid.stats.innerText()
  const windup = await lab('motor-windup')
  await expect(windup.stats).toContainText('71.2 rpm')
  await windup.press('Protected')
  await expect(windup.stats).toContainText('62.5 rpm')
  await windup.slider.press('Home')
  await windup.reset()
  expect(await pid.stats.innerText()).toBe(saved)
  await pid.reset()
})

test('mobile robot experiments isolate turning, pose drift, delay and heading uncertainty', async ({
  page,
  isMobile,
}) => {
  const { article, lab } = await roboticsBench(page, isMobile)
  await article('differential-drive')
  const drive = await lab('differential-drive')
  await expect(drive.stats).toContainText('60 cm')
  await drive.frame
    .getByRole('slider', { name: 'Track width (cm)' })
    .press('End')
  await expect(drive.stats).toContainText('90 cm')
  await drive.press('Straight')
  await expect(drive.stats).toContainText('Straight')
  await drive.press('Spin')
  await expect(drive.stats).toContainText('Radius0 cm')
  await drive.reset()

  await article('sensor-frames')
  const sensor = await lab('sensor-frames')
  await expect(sensor.stats).toContainText('2, 2.2')
  await sensor.slider.press('Home')
  await expect(sensor.stats).toContainText('Map (m)2, 2')
  await sensor.frame.getByRole('slider').last().press('End')
  await expect(sensor.stats).toContainText('Map (m)1, 1')
  await sensor.reset()

  await article('wheel-odometry')
  const odometry = await lab('wheel-odometry')
  await expect(odometry.stats).toContainText('0.90 m')
  for (let i = 0; i < 3; i++) await odometry.slider.press('ArrowLeft')
  await expect(odometry.stats).toContainText('Separation0.00 m')
  const slip = await lab('wheel-slip')
  await expect(slip.stats).toContainText('-14.3°')
  await slip.slider.press('End')
  await expect(slip.stats).toContainText('-28.6°')
  await slip.press('Replay')
  await expect(slip.frame.getByRole('button', { name: 'Pause' })).toBeVisible()
  await slip.frame.getByRole('slider').last().press('Home')
  await expect(slip.stats).toContainText('Separation0.00 m')
  await slip.reset()
  await expect(odometry.slider).toHaveValue('0')
  await odometry.reset()

  await article('sensor-timing')
  const delay = await lab('sensor-timing')
  await expect(delay.stats).toContainText('Error0.50 m')
  await delay.frame.getByRole('slider').last().press('End')
  await expect(delay.stats).toContainText('Error1.00 m')
  await delay.press('Capture pose')
  await expect(delay.stats).toContainText('Error0.00 m')
  await delay.reset()

  await article('heading-fusion')
  const fusion = await lab('heading-fusion')
  await expect(fusion.stats).toContainText('Estimate3.00°')
  await fusion.slider.press('End')
  await expect(fusion.stats).toContainText('Estimate40.84°')
  await fusion.slider.press('Home')
  await fusion.frame.getByRole('slider').last().press('End')
  await expect(fusion.stats).toContainText('Gain0.14')
  await fusion.frame.getByRole('slider').nth(1).press('End')
  await expect(fusion.stats).toContainText('Gain0.32')
  await fusion.reset()
})

test('navigation experiments reveal occlusion, false matches and route limits', async ({
  page,
  isMobile,
}) => {
  const { article, lab } = await roboticsBench(page, isMobile)
  await article('lidar-scan')
  const lidar = await lab('lidar-scan')
  await expect(lidar.stats).toContainText('Hits19 cells')
  await lidar.press('Far side')
  await expect(lidar.stats).toContainText('Hits28 cells')
  await lidar.slider.press('Home')
  await expect(lidar.stats).toContainText('Hits19 cells')
  await lidar.reset()

  await article('stereo-depth')
  const stereo = await lab('stereo-depth')
  await expect(stereo.stats).toContainText('Error0.31 m')
  await stereo.slider.press('End')
  await expect(stereo.stats).toContainText('Error1.72 m')
  await stereo.press('Exact')
  await expect(stereo.stats).toContainText('Error0.00 m')
  await stereo.reset()

  await article('loop-closure')
  const loop = await lab('loop-closure')
  await loop.press('Accept A')
  await expect(loop.stats).toContainText('Error0.00 m')
  const wrong = await lab('false-match')
  await wrong.press('Force B')
  await expect(wrong.stats).toContainText('Error2.00 m')
  await wrong.reset()
  await expect(loop.stats).toContainText('Error0.00 m')
  await loop.reset()

  await article('costmap')
  const map = await lab('costmap')
  await expect(map.stats).toContainText('Route7.2 m')
  await map.press('Point')
  await expect(map.stats).toContainText('FitContact')
  await map.slider.press('Home')
  await expect(map.stats).toContainText('FitClear')
  await map.press('Footprint')
  await map.slider.press('End')
  await expect(map.stats).toContainText('FitBlocked')
  await map.reset()

  await article('path-tracking')
  const path = await lab('path-tracking')
  await path.slider.press('Home')
  await expect(path.stats).toContainText('Peak10 cm')
  await path.slider.press('End')
  await expect(path.stats).toContainText('Peak69 cm')
  await path.press('Block aisle')
  await expect(path.stats).toContainText('StatusReplan')
  await path.press('Replay')
  await expect(path.stats).toContainText('StatusEn route')
  await path.reset()
})

test('flight experiments separate tilt, yaw, motor limits, rate lag and drift', async ({
  page,
  isMobile,
}) => {
  const { article, lab, point } = await roboticsBench(page, isMobile)
  await article('quadcopter-tilt')
  const tilt = await lab('quadcopter-tilt')
  await expect(tilt.stats).toContainText('Height-0.66 m')
  await tilt.press('Hold height')
  await expect(tilt.stats).toContainText('Thrust11.33 N')
  await expect(tilt.stats).toContainText('Height0.00 m')
  await page.goto('/learn/robotics/quadcopter-tilt#experiment-quadcopter-yaw')
  await expect(page.locator('#experiment-quadcopter-yaw')).toBeInViewport()
  const yaw = await lab('quadcopter-yaw')
  await expect(yaw.stats).toContainText('East1.00 m')
  await yaw.press('Map')
  await expect(yaw.stats).toContainText('North1.00 m')
  await yaw.slider.press('End')
  await yaw.press('Body')
  await expect(yaw.stats).toContainText('North-1.00 m')
  await yaw.reset()
  await expect(tilt.stats).toContainText('Thrust11.33 N')
  await tilt.reset()
  await point(tilt.frame, 190, 103)
  await expect(tilt.stats).toContainText('Height-1.44 m')
  await tilt.reset()

  await article('rotor-mixing')
  const mixer = await lab('rotor-mixing')
  await expect(mixer.stats).toContainText('Roll60.0 N·cm')
  await mixer.press('Pitch')
  await expect(mixer.stats).toContainText('Pitch60.0 N·cm')
  await mixer.press('Yaw')
  await expect(mixer.stats).toContainText('Yaw8.0 N·cm')
  await mixer.slider.press('ArrowRight')
  await mixer.slider.press('ArrowRight')
  await expect(mixer.stats).toContainText('Total13.0 N')
  await expect(mixer.stats).toContainText('Clipped2 / 4')
  await mixer.reset()
  await point(mixer.frame, 321, 70)
  // Each high motor clips at 4 N while the opposite pair drops to 0.5 N.
  await expect(mixer.stats).toContainText('Roll-105.0 N·cm')
  await expect(mixer.stats).toContainText('Clipped2 / 4')
  await mixer.reset()

  await article('flight-control')
  const loops = await lab('flight-control')
  await expect(loops.stats).toContainText('Actual36.1°/s')
  await loops.frame.getByRole('slider').last().press('End')
  await expect(loops.stats).toContainText('Actual7.8°/s')
  await loops.press('Position')
  await expect(loops.stats).toContainText('Target1.00 m')
  await loops.press('Play')
  await loops.press('Pause')
  await loops.reset()

  await article('horizon-drift')
  const horizon = await lab('horizon-drift')
  await expect(horizon.stats).toContainText('Fused0.49°')
  await horizon.press('Push 2 m/s²')
  await expect(horizon.stats).toContainText('Accel11.52°')
  await expect(horizon.stats).toContainText('Fused10.47°')
  await horizon.frame.getByRole('slider').last().press('Home')
  await expect(horizon.stats).toContainText('Fused2.00°')
  await horizon.reset()
})

test('mission experiments connect waypoints, image coverage, return energy and photo timing', async ({
  page,
  isMobile,
}) => {
  const { article, lab, point } = await roboticsBench(page, isMobile)
  await article('horizon-drift')
  await page
    .getByRole('navigation', { name: 'Lesson navigation' })
    .getByRole('link', { name: 'Drone missions' })
    .click()
  await expect(page).toHaveURL('/learn/robotics/topics/drone-missions')
  await expect(page.locator('.learn-row')).toHaveCount(4)
  await page.locator('.learn-row').first().click()
  await expect(page).toHaveURL('/learn/robotics/drone-waypoints')
  const route = await lab('drone-waypoints')
  await expect(route.stats).toContainText('Speed1.68 m/s')
  await point(route.frame, 280, 218)
  await expect(route.stats).toContainText('Accel0.00 m/s²')
  await route.reset()
  await route.slider.press('Home')
  await expect(route.stats).toContainText('Speed2.38 m/s')
  await route.press('Turn')
  await expect(route.stats).toContainText('Accel2.00 m/s²')

  await article('camera-coverage')
  const camera = await lab('camera-coverage')
  await expect(camera.stats).toContainText('Covered75.0%')
  await point(camera.frame, 433, 107)
  await expect(camera.stats).toContainText('Covered100.0%')
  await expect(camera.stats).toContainText('Detail2.31 mm/px')
  await camera.frame.getByRole('slider').last().press('End')
  await expect(camera.stats).toContainText('Covered93.6%')
  await camera.reset()

  await article('return-energy')
  const energy = await lab('return-energy')
  await expect(energy.stats).toContainText('Margin3.33 Wh')
  await energy.press('Detour')
  await energy.slider.press('Home')
  await expect(energy.stats).toContainText('Margin-1.67 Wh')
  await page.goto('/learn/robotics/return-energy#experiment-return-headwind')
  await expect(page.locator('#experiment-return-headwind')).toBeInViewport()
  const wind = await lab('return-headwind')
  await expect(wind.stats).toContainText('Margin0.00 Wh')
  await wind.slider.press('End')
  await expect(wind.stats).toContainText('Margin-6.67 Wh')
  await wind.frame.getByRole('slider').nth(1).press('Home')
  await expect(wind.stats).toContainText('Margin5.83 Wh')
  await wind.reset()
  await expect(energy.stats).toContainText('Margin-1.67 Wh')
  await energy.reset()

  await article('inspection-log')
  const log = await lab('inspection-log')
  await expect(log.stats).toContainText('Offset-60 cm')
  await log.press('Late photo')
  await expect(log.stats).toContainText('Offset60 cm')
  await log.frame.getByRole('slider').last().press('Home')
  await log.press('Rerun')
  await log.press('Pause')
  await log.slider.press('End')
  await expect(log.stats).toContainText('Hits4 / 4')
  await log.reset()
})
