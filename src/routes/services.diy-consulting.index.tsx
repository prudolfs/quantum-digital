import { createFileRoute, redirect } from '@tanstack/react-router'
import { workshopPaths } from '../../shared/workshop'

export const Route = createFileRoute('/services/diy-consulting/')({
  beforeLoad: () => {
    throw redirect({
      to: workshopPaths.en,
      statusCode: 301,
      search: true,
      hash: true,
    })
  },
})
