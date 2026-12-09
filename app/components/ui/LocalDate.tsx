'use client'

import { useSyncExternalStore, type HTMLAttributes } from 'react'

type LocalDateProps = Omit<HTMLAttributes<HTMLTimeElement>, 'children'> & {
    date: string
}

function subscribe() {
    return () => {}
}

export function LocalDate({ date, ...props }: LocalDateProps) {
    const text = useSyncExternalStore(
        subscribe,
        () => new Date(date).toLocaleDateString(),
        () => new Date(date).toLocaleDateString('en-US', { timeZone: 'UTC' })
    )

    return (
        <time dateTime={date} {...props}>
            {text}
        </time>
    )
}
