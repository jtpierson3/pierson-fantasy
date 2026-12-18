import { Suspense } from 'react'
import { Skeleton } from '@/app/components/ui/Skeleton'
import MyTeamContainer from '@/app/dashboard/my-team/my-team-container/MyTeamContainer'

function MyTeamSkeleton() {
  return (
    <div className="p-6" role="status">
      <span className="sr-only">Loading your team</span>
      <Skeleton className="mb-6 h-6 w-32" />
      <div className="mb-6 flex gap-4">
        {[...Array(4)].map((_, index) => (
          <Skeleton key={index} className="h-8 w-32" />
        ))}
      </div>
      <Skeleton className="h-96 rounded-xl" />
    </div>
  )
}

export default function MyTeamPage() {
  return(
    <Suspense fallback={<MyTeamSkeleton />}>
      <MyTeamContainer />
    </Suspense>
  )
}
