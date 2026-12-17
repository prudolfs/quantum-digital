import { createFileRoute, redirect } from '@tanstack/react-router'
import { workshopBookingPaths } from '../../shared/workshop'

export const Route = createFileRoute('/services/diy-consulting/booking')({
  beforeLoad: ({ location }) => {
    throw redirect({
      href: workshopBookingPaths.en + location.searchStr,
      statusCode: 307,
    })
  },
})
