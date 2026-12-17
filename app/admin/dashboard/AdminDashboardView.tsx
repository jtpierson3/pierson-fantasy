import type { WaiverRunStatus } from '@/lib/waiverWindowStatus'
import WaiverRunTileContainer from '@/app/admin/dashboard/waiver-run-tile/WaiverRunTileContainer'

type Props = {
    waiverRunStatus: WaiverRunStatus
    waiverGameweekStart: string | null
}

export default function AdminDashboardView({ waiverRunStatus, waiverGameweekStart }: Props) {
    return (
        <div className="flex flex-col gap-6">
            <h1 className="text-xl font-medium text-content">Admin Dashboard</h1>

            <section aria-labelledby="all-leagues-heading" className="flex flex-col gap-3">
                <h2 id="all-leagues-heading" className="text-sm font-medium text-content">
                    All Leagues
                </h2>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-4">
                    <WaiverRunTileContainer status={waiverRunStatus} gameweekStart={waiverGameweekStart} />
                </div>
            </section>
        </div>
    )
}
