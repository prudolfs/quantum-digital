declare module '*.md?lesson' {
  const content: { openingHtml: string | null; bodyHtml: string }
  export default content
}
