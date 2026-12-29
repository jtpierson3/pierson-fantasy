import { getGameweekStatus } from '@/app/admin/league/[id]/matchups/MatchupManager.helpers'

describe('getGameweekStatus', () => {
    it('calls a week that is neither finalized nor current Upcoming', () => {
        expect(getGameweekStatus({ isComplete: false, isCurrent: false }).label).toBe('Upcoming')
    })

    it('calls the current week In progress', () => {
        expect(getGameweekStatus({ isComplete: false, isCurrent: true }).label).toBe('In progress')
    })

    it('calls a finalized week Finalized, even if it is still marked current', () => {
        expect(getGameweekStatus({ isComplete: true, isCurrent: true }).label).toBe('Finalized')
    })
})
