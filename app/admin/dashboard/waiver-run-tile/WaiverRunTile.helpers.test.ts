import {
    formatMinutesLate,
    getWaiverRunTileContent,
} from '@/app/admin/dashboard/waiver-run-tile/WaiverRunTile.helpers'
import { formatLeagueTime } from '@/lib/leagueTimeFormat'
import { WaiverRunStatus } from '@/lib/waiverWindowStatus'

describe('formatMinutesLate', () => {
    it('says less than a minute at the moemnt the window closes', () => {
        expect(formatMinutesLate(0)).toBe('Less than a minute late')
    })

    it('uses the singular for exactly 1 minute', () => {
        expect(formatMinutesLate(1)).toBe('1 minute late')
    })

    it('shows minutes only just before the hour', () => {
        expect(formatMinutesLate(59)).toBe('59 minutes late')
    })

    it('drops the minutes when it is exactly 1 hour', () => {
        expect(formatMinutesLate(60)).toBe('1 hour late')
    })

    it('shows hours and minutes together', () => {
        expect(formatMinutesLate(63)).toBe('1 hour 3 minutes late')
    })

    it('uses the plural for exactly 2 hours', () => {
        expect(formatMinutesLate(120)).toBe('2 hours late')
    })

    it('keeps the singular minute after the 2 hour mark', () => {
        expect(formatMinutesLate(121)).toBe('2 hours 1 minute late')
    })
})

const opensAt = new Date('2026-10-10T17:00:00Z')
const ranAt = new Date('2026-10-10T17:05:00Z')

describe('getWaiverRunTileContent', () => {
    it('is neutral with an explanation when there is no window', () => {
        const status: WaiverRunStatus = { state: 'no-window', runAllowed: false }

        expect(getWaiverRunTileContent(status)).toEqual({
            variant: 'neutral',
            statusWord: 'Not open',
            detail: 'No upcoming gameweek',
        })
    })

    it('is neutral and shows when the window opens while waiting', () => {
        const status: WaiverRunStatus = { state: 'waiting', opensAt, runAllowed: false }

        expect(getWaiverRunTileContent(status)).toEqual({
            variant: 'neutral',
            statusWord: 'Not open',
            detail: `Opens ${formatLeagueTime(opensAt)}`
        })
    })

    it('is danger and shows how late it is when overdue', () => {
        const status: WaiverRunStatus = { state: 'overdue', minutesLate: 63, runAllowed: true }

        expect(getWaiverRunTileContent(status)).toEqual({
            variant: 'danger',
            statusWord: 'Late',
            detail: formatMinutesLate(63),
        })
    })

    it('is accent and says Automatic when the cron ran it', () => {
        const status: WaiverRunStatus = {
            state: 'done',
            ranAt,
            ranBy: { kind: 'automation' },
            runAllowed: false,
        }

        expect(getWaiverRunTileContent(status)).toEqual({
            variant: 'accent',
            statusWord: 'Done',
            detail: `Ran ${formatLeagueTime(ranAt)} - Automatic`,
        })
    })

    it('is accent and names the admin when a person ran it', () => {
        const status: WaiverRunStatus = {
            state: 'done',
            ranAt,
            ranBy: { kind: 'admin', id: 'user-1', username: 'jimmy' },
            runAllowed: false,
        }

        expect(getWaiverRunTileContent(status)).toEqual({
            variant: 'accent',
            statusWord: 'Done',
            detail: `Ran ${formatLeagueTime(ranAt)} - jimmy`,
        })
    })
})
