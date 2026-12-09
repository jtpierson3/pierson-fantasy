'use client'

import { useSyncExternalStore, type HTMLAttributes } from 'react'

type LocalDateProps = Omit<HTMLAttributes<HTMLTimeElement>, 'children'> & {
    date: string
}

// Nothing to subscribe to: the date never changes after render.
function subscribe() {
    return () => {}
}

// The server, and the browser's first render while hydrating, can't know the viewer's
// locale or timezone, so both show a fixed UTC date. Right after hydration React swaps in
// the viewer's own format, so the page never mismatches the server's HTML.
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
