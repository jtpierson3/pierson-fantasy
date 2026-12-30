type GameweekFlags = { isComplete: boolean; isCurrent: boolean }

type GameweekStatus = {
    label: 'Finalized' | 'In progress' | 'Upcoming'
    variant: 'success' | 'info' | 'neutral'
}

export function getGameweekStatus({ isComplete, isCurrent }: GameweekFlags): GameweekStatus {
    if (isComplete) return { label: 'Finalized', variant: 'success' }
    if (isCurrent) return { label: 'In progress', variant: 'info' }
    return { label: 'Upcoming', variant: 'neutral' }
}
