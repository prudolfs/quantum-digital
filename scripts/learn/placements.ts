import type { MarkdownExtension } from '@tanstack/markdown'

// Parse at block boundaries so a marker in a code example stays literal.
export const placements: MarkdownExtension = {
  name: 'learn-experiment',
  parseBlock({ lines, index, consume }) {
    const line = lines[index].trim()
    if (!/^<!--\s*learn:experiment/.test(line)) return
    const match =
      /^<!-- learn:experiment(?: ([a-z0-9]+(?:-[a-z0-9]+)*))? -->$/.exec(line)
    if (!match) throw new Error('Invalid experiment marker: ' + line)
    consume(1)
    return {
      type: 'component',
      name: 'learn-experiment',
      attributes: { id: match[1] ?? '' },
      children: [],
    }
  },
  renderHtml(node) {
    if (node.type === 'component' && node.name === 'learn-experiment')
      return '<!--learn:experiment ' + node.attributes.id + '-->'
  },
}

export function splitLesson(html: string) {
  const blocks = html.split(/<!--learn:experiment ([a-z0-9-]*)-->/)
  return blocks.flatMap((part, index) =>
    index % 2 ? [] : [{ html: part.trim(), marker: blocks[index + 1] ?? null }],
  )
}
