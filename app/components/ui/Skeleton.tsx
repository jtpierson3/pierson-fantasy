import type { HTMLAttributes } from 'react'
import { classNames } from '@/lib/classNames'

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            aria-hidden="true"
            className={classNames('rounded-md bg-surface-sunken motion-safe:animate-pulse', className)}
            {...props}
        />
    )
}
