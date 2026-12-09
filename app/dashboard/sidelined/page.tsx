import { Suspense } from 'react'
import { Skeleton } from '@/app/components/ui/Skeleton'
import SidelinedContainer from './SidelinedContainer'
import styles from './Sidelined.module.css'

function SidelinedSkeleton() {
    return (
        <div className="p-6" role="status">
            <span className="sr-only">Loading sidelined players</span>
            <Skeleton className="mb-6 h-6 w-32" />
            <div className={styles.columns}>
                <Skeleton className="h-96 rounded-xl" />
                <Skeleton className="h-96 rounded-xl" />
            </div>
        </div>
    )
}

export default function SidelinedPage() {
    return (
        <Suspense fallback={<SidelinedSkeleton />}>
            <SidelinedContainer />
        </Suspense>
    )
}