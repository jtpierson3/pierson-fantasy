import { Suspense } from 'react'
import { Skeleton } from '@/app/components/ui/Skeleton'
import AdminDashboardContainer from '@/app/admin/dashboard/AdminDashboardContainer'

function AdminDashboardSkeleton() {
    return (
        <div className="flex flex-col gap-6" role="status">
            <span className="sr-only">Loading admin dashboard</span>
            <Skeleton className="h-6 w-48" />
            <div className="flex flex-col gap-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-40 w-56 rounded-xl" />
            </div>
        </div>
    )
}

export default function AdminPage() {
    return (
        <Suspense fallback={<AdminDashboardSkeleton />}>
            <AdminDashboardContainer />
        </Suspense>
    )
}
