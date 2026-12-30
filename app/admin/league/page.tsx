import { Suspense } from 'react'
import LeagueSettingsContainer from '@/app/admin/league/LeagueSettingsContainer'
import { Skeleton } from '@/app/components/ui/Skeleton'

function LeagueSettingsSkeleton() {
    return (
        <div role="status">
            <span className="sr-only">Loading league settings</span>
            <Skeleton className="mb-6 h-6 w-40" />
            <Skeleton className="h-64 rounded-xl" />
        </div>
    )
}

export default function LeagueSettingsPage() {
    return (
        <Suspense fallback={<LeagueSettingsSkeleton />}>
            <LeagueSettingsContainer />
        </Suspense>
    )
}
