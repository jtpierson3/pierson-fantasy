import { formatLeagueTime } from '@/lib/leagueTimeFormat'
import type { WaiverRanBy, WaiverRunStatus } from '@/lib/waiverWindowStatus'

const MINUTES_PER_HOUR = 60

export type WaiverRunTileVariant = 'neutral' | 'danger' | 'accent'

export type WaiverRunTileContent = {
    variant: WaiverRunTileVariant
    statusWord: string
    detail: string
}

function pluralize(count: number, unit: string): string {
    return `${count} ${unit}${count === 1 ? '' : 's'}`
}

export function formatMinutesLate(minutesLate: number): string {
    if (minutesLate < 1) return 'Less than a minute late'

    const hours = Math.floor(minutesLate / MINUTES_PER_HOUR)
    const minutes = minutesLate % MINUTES_PER_HOUR

    const parts: string[] = []
    if (hours > 0) parts.push(pluralize(hours, 'hour'))
    if (minutes > 0) parts.push(pluralize(minutes, 'minute'))

    return `${parts.join(' ')} late`
}

function describeRanBy(ranBy: WaiverRanBy): string {
    return ranBy.kind === 'automation' ? 'Automatic' : ranBy.username
}

export function getWaiverRunTileContent(status: WaiverRunStatus): WaiverRunTileContent {
    switch (status.state) {
        case 'no-window':
            return {
                variant: 'neutral',
                statusWord: 'Not open',
                detail: 'No upcoming gameweek',
            }
        case 'waiting':
            return {
                variant: 'neutral',
                statusWord: 'Not open',
                detail: `Opens ${formatLeagueTime(status.opensAt)}`,
            }
        case 'overdue':
            return {
                variant: 'danger',
                statusWord: 'Late',
                detail: formatMinutesLate(status.minutesLate),
            }
        case 'done':
            return {
                variant: 'accent',
                statusWord: 'Done',
                detail: `Ran ${formatLeagueTime(status.ranAt)} - ${describeRanBy(status.ranBy)}`
            }
    }
}
