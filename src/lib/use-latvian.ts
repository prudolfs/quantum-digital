import { useLocation } from '@tanstack/react-router'
import { workshopLocale } from '../../shared/workshop'

export function useLatvian() {
  return useLocation({
    select: ({ pathname }) => workshopLocale(pathname) === 'lv',
  })
}
