import { getCurrentWaiverRunStatus } from '@/lib/waiverProcessing'
import AdminDashboardView from '@/app/admin/dashboard/AdminDashboardView'

export default async function AdminDashboardContainer() {
    const { waiverWindow, status } = await getCurrentWaiverRunStatus()

    return (
        <AdminDashboardView
            waiverRunStatus={status}
            waiverGameweekStart={waiverWindow?.gameweekStart.toISOString() ?? null}
        />
    )
}
