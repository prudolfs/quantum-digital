import type { MarkdownExtension } from '@tanstack/markdown'
import { renderToString } from 'katex'

const blockDelimiter = /^ {0,3}\$\$[ \t]*$/
const inlineExpression = /\$(?![\s$])((?:\\[^\n]|[^\\$\n])+?)\$(?![\d$])/y

export const learnMath: MarkdownExtension = {
  name: 'learn-math',
  parseBlock({ lines, index, consume }) {
    if (!blockDelimiter.test(lines[index])) return
    const end = lines.findIndex(
      (line, lineIndex) => lineIndex > index && blockDelimiter.test(line),
    )
    if (end === -1) return

    const tex = lines
      .slice(index + 1, end)
      .join('\n')
      .trim()
    if (!tex) return

    consume(end - index + 1)
    return {
      type: 'component',
      name: 'learn-math',
      attributes: { tex },
      children: [],
    }
  },
  inlineParser: {
    markers: '$',
    parse({ source, index }) {
      if (source[index - 1] === '$') return
      inlineExpression.lastIndex = index
      const match = inlineExpression.exec(source)
      if (!match || match[1] !== match[1].trimEnd()) return

      return {
        node: {
          type: 'inlineComponent',
          name: 'learn-math',
          attributes: { tex: match[1] },
          children: [],
        },
        length: match[0].length,
      }
    },
  },
  renderHtml(node) {
    if (
      (node.type !== 'component' && node.type !== 'inlineComponent') ||
      node.name !== 'learn-math'
    )
      return

    const displayMode = node.type === 'component'
    const math = renderToString(node.attributes.tex, {
      displayMode,
      output: 'mathml',
      trust: false,
    })
    return displayMode ? '<div class="learn-equation">' + math + '</div>' : math
  },
}
