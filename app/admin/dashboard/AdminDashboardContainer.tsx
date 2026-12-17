import { getCurrentWaiverRunStatus } from '@/lib/waiverProcessing'
import AdminDashboardView from '@/app/admin/dashboard/AdminDashboardView'

export default async function AdminDashboardContainer() {
    const { status } = await getCurrentWaiverRunStatus()

    return <AdminDashboardView waiverRunStatus={status} />
}
