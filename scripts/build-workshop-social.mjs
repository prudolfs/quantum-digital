import { readFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { workshopCopy } from '../shared/workshop.ts'

const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  const art = (await readFile('public/workshop/build.webp')).toString('base64')
  const q = (await readFile('public/hero/q-symbol.svg')).toString('base64')
  const inter = (
    await readFile(
      'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
    )
  ).toString('base64')
  for (const locale of ['en', 'lv']) {
    const copy = workshopCopy[locale]
    await page.setContent(`<!doctype html><html lang="${locale}"><meta charset="utf-8"><style>
      @font-face { font-family: Inter; src: url(data:font/woff2;base64,${inter}); font-weight: 100 900 }
      * { box-sizing: border-box }
      body { margin: 0; width: 1200px; height: 630px; color: #e7f6ff; font-family: Inter, sans-serif;
        background: radial-gradient(ellipse at 75% 53%, #113960, transparent 64%), #030812; }
      main { height: 100%; padding: 66px 72px; display: grid; align-items: center; grid-template-columns: 58% 42%; }
      .brand { display: flex; align-items: center; gap: 14px; color: #d7ecfa; font-size: 24px; font-weight: 600 }
      .brand img { width: 36px; height: 36px }
      h1 { font-size: 84px; font-weight: 540; line-height: .96; letter-spacing: -.075em; margin: 28px 0 22px; max-width: 580px; }
      html:lang(lv) h1 { white-space: nowrap; }
      p { font-size: 29px; line-height: 1.28; color: #cce9fa; margin-block: 0 16px; }
      .experience { color: #f5b85b; font-size: 23px; }
      .art { width: 520px; max-width: none; margin-left: -28px; filter: drop-shadow(0 26px 26px #03081280); }
    </style><main><div><div class="brand"><img src="data:image/svg+xml;base64,${q}" alt="">Quantum Digital</div>
    <h1>${copy.title}</h1><p>${copy.lead}</p><p class="experience">${copy.experience.split('. ')[0]}.</p>
    </div><img class="art" src="data:image/webp;base64,${art}" alt=""></main></html>`)
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: `public/workshop/social-${locale}.png` })
  }
} finally {
  await browser.close()
}
