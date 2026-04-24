
import CenteredSpin from '@/app/component/CenteredSpin'
import { redirect } from 'next/navigation'

export default function DashboardPage() {
  redirect('/dashboard/home')
  return(
    <CenteredSpin/>
  )
}