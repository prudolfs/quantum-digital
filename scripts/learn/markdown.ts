import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { renderHtml } from '@tanstack/markdown/html'
import { createHighlighter } from 'shiki'
import { normalizePath, type Plugin } from 'vite'
import { learnMath } from './math'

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
        langs: ['typescript', 'javascript', 'tsx', 'jsx', 'python', 'rust'],
      }))
      const languages = shiki.getLoadedLanguages() as string[]
      const render = (part: string) =>
        renderHtml(part, {
          allowHtml: false,
          extensions: [
            learnMath,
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
                    'night-owl': {
                      '#5f7e97': '#7795b1',
                      '#637777': '#819797',
                      '#d3423e': '#e96560',
                    },
                    'night-owl-light': {
                      '#0c969b': '#166b61',
                      '#4876d6': '#3567be',
                      '#5f7e97': '#526e85',
                      '#939dbb': '#606c86',
                      '#989fb1': '#606c86',
                      '#bc5454': '#a04545',
                      '#c96765': '#a14344',
                      '#d3423e': '#b43733',
                    },
                  },
                })
              },
            },
          ],
        })
      const [first, rest, extra] = source.split(
        /^<!-- learn:experiment -->[ \t]*$/m,
      )
      if (extra !== undefined)
        this.error('A lesson can place its experiment once')
      const body =
        rest === undefined
          ? { openingHtml: null, bodyHtml: render(first) }
          : { openingHtml: render(first), bodyHtml: render(rest) }
      return `export default ${JSON.stringify(body)}`
    },
  }
}
