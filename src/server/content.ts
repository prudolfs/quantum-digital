import { createServerFn } from '@tanstack/react-start'
import { defaultContent } from '../../shared/content-defaults'
import type { PublishedContent } from '../../shared/content'

export async function fetchPublishedContent(): Promise<PublishedContent> {
  return defaultContent
}
export const loadPublishedContent = createServerFn({ method: 'GET' }).handler(
  fetchPublishedContent,
)
