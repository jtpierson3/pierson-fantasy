import { Suspense } from 'react'
import MatchupsContainer from '@/app/admin/league/[id]/matchups/MatchupsContainer'
import { Skeleton } from '@/app/components/ui/Skeleton'

function MatchupSkeleton() {
  return (
    <div className="mx-auto max-w-4xl" role="status">
      <span className="sr-only">Loading matchups</span>
      <Skeleton className="mb-6 h-6 w-48" />
      <Skeleton className="h-64 rounded-xl" />
    </div>
  )
}

export default function MatchupsPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<MatchupSkeleton />}>
      {params.then(({ id }) => <MatchupsContainer leagueId={id} />)}
    </Suspense>
  )
}
