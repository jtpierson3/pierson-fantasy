import { WAIVER_TIMEZONE } from '@/lib/waiverWindowCalculation'

// Always shown in the league's timezone (not the viewer's) so the label matches when
// waivers actually process, and the server and browser renders agree.
export function formatLeagueTime(time: Date | string): string {
    return new Date(time).toLocaleString('en-US', {
        timeZone: WAIVER_TIMEZONE,
        weekday: 'short',
        hour: 'numeric',
        minute: '2-digit',
        timeZoneName: 'short',
    })
}
