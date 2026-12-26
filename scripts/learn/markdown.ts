import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { renderHtml } from '@tanstack/markdown/html'
import { createHighlighter } from 'shiki'
import { normalizePath, type Plugin } from 'vite'

export function learnMarkdown(): Plugin {
  const suffix = '?lesson'
  let lessonRoot: string
  let highlighter: ReturnType<typeof createHighlighter> | undefined

  return {
    name: 'learn-markdown',
    enforce: 'pre',
    configResolved(config) {
      lessonRoot =
        normalizePath(resolve(config.root, 'src/content/learn')) + '/'
    },
    async load(id) {
      if (!id.startsWith(lessonRoot) || !id.endsWith('.md' + suffix)) return

      const file = id.slice(0, -suffix.length)
      this.addWatchFile(file)
      const source = await readFile(file, 'utf8')
      const shiki = await (highlighter ??= createHighlighter({
        themes: ['night-owl', 'night-owl-light'],
        langs: ['typescript', 'javascript', 'tsx', 'jsx'],
      }))
      const languages = shiki.getLoadedLanguages() as string[]
      const html = renderHtml(source, {
        allowHtml: false,
        extensions: [
          {
            name: 'learn-highlight',
            renderHtml(node) {
              if (node.type !== 'code') return
              const language = node.lang ?? ''
              return shiki.codeToHtml(node.value, {
                lang: languages.includes(language) ? language : 'text',
                themes: { dark: 'night-owl', light: 'night-owl-light' },
                defaultColor: false,
                colorReplacements: {
                  'night-owl': { '#637777': '#819797' },
                  'night-owl-light': {
                    '#0c969b': '#166b61',
                    '#4876d6': '#3567be',
                    '#939dbb': '#606c86',
                    '#989fb1': '#606c86',
                    '#c96765': '#a14344',
                  },
                },
              })
            },
          },
        ],
      })
      return `export default ${JSON.stringify(html)}`
    },
  }
}
