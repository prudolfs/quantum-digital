import { readFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'

async function embed(path) {
  return readFile(new URL('../' + path, import.meta.url), 'base64')
}

const logo = await embed('public/hero/q-symbol.svg')
const quad = await embed('public/learn/models/quad-camera.webp')
const inter = await embed(
  'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
)

// Motor centers in the original 960 × 600 Learn render.
const rotors = [
  [247, 158, 32],
  [806, 201, -32],
  [154, 272, -32],
  [713, 315, 32],
]
  .map(
    ([x, y, angle]) => `
  <g transform="translate(${x} ${y}) scale(1 .308)">
    <circle r="150" fill="#66d6ff" fill-opacity=".15" stroke="#78dbff" stroke-width="4"/>
    <g transform="rotate(${angle})">
      <path d="M-147 -3Q-132 -42 0 -12L147 3Q132 42 0 12Z" fill="#85dcff"/>
      <circle r="21" fill="#ffc36b"/>
    </g>
  </g>`,
  )
  .join('')

const browser = await chromium.launch()
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  })
  await page.setContent(`<!doctype html><html lang="en"><meta charset="utf-8"><style>
    @font-face { font-family: Inter; src: url(data:font/woff2;base64,${inter}); font-weight: 100 900 }
    body { margin: 0; color: #e7f6ff; font-family: Inter, sans-serif;
      background: radial-gradient(ellipse at 74% 48%, #123e69, transparent 63%), #030812 }
    main { height: 630px; margin-left: 72px; display: flex; flex-direction: column; justify-content: center }
    header { display: flex; align-items: center; gap: 14px; color: #d7ecfa; font-size: 24px; font-weight: 600 }
    h1 { font-size: 124px; font-weight: 540; line-height: .96; letter-spacing: -.075em; margin: 28px 0 22px -6px }
    p { font-size: 30px; line-height: 1.32; color: #cce9fa; margin: 0 }
    svg { position: absolute; inset: 0 }
  </style><main>
    <header><img width="36" height="36" src="data:image/svg+xml;base64,${logo}">Quantum Digital</header>
    <h1>Learn</h1>
    <p>Explore engineering concepts<br>through interactive experiments.</p>
  </main>
  <svg width="1200" height="630" fill="none">
    <defs>
      <pattern id="grid" width="56" height="56" patternUnits="userSpaceOnUse" patternTransform="matrix(1 .18 -.58 .32 870 476)">
        <path d="M0 56V0H56" stroke="#64beff" stroke-width="2"/>
      </pattern>
      <radialGradient id="fade">
        <stop stop-color="white" stop-opacity=".55"/>
        <stop offset="1" stop-color="white" stop-opacity="0"/>
      </radialGradient>
      <mask id="floor"><ellipse cx="870" cy="476" rx="360" ry="138" fill="url(#fade)"/></mask>
    </defs>
    <rect width="1200" height="630" fill="url(#grid)" mask="url(#floor)"/>
    <g stroke="#60d4ff" stroke-width="2">
      <ellipse cx="870" cy="476" rx="142" ry="44" opacity=".38"/>
      <ellipse cx="870" cy="476" rx="115" ry="35" fill="#36aaff" fill-opacity=".08"/>
    </g>
    <path d="M870 476C1120 496 1165 389 1022 346" stroke="#ffbf64" stroke-width="3" stroke-dasharray="7 9" stroke-linecap="round"/>
    <ellipse cx="870" cy="476" rx="13" ry="5" fill="#ffbf64"/>
    <g transform="translate(582 83) scale(.6)">
      <image width="960" height="600" href="data:image/webp;base64,${quad}"/>
      ${rotors}
    </g>
  </svg></html>`)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'public/learn/social.png' })
} finally {
  await browser.close()
}
