declare module '*.md?lesson' {
  const content: Array<{ html: string; marker: string | null }>
  export default content
}
