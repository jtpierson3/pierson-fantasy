import { formatLeagueTime } from '@/lib/leagueTimeFormat'

// Inputs are explicit UTC instants so results never depend on the machine's timezone.
// Central is UTC-5 in summar (CDT) and UTC-6 in winter (CST).
describe('formatLeagueTime', () => {
    it('shows summer times as CDT', () => {
        expect(formatLeagueTime('2026-10-10T19:00:00Z')).toBe('Sat, 2:00 PM CDT')
    })

    it('shows winter times as CST', () => {
        expect(formatLeagueTime('2026-12-12T20:05:00Z')).toBe('Sat, 2:05 PM CST')
    })

    it('uses the league day, not the UTC day, when they differ', () => {
        expect(formatLeagueTime('2026-10-11T04:30:00Z')).toBe('Sat, 11:30 PM CDT')
    })

    it('gives the same text for a Date as for its ISO string', () => {
        const iso = '2026-10-10T19:00::00Z'
        expect(formatLeagueTime(new Date(iso))).toBe(formatLeagueTime(iso))
    })
})