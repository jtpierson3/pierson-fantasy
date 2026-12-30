import { applyScoreEdit } from '@/app/admin/league/[id]/matchups/matchup-card/MatchupCard.helpers'

const saved = { homePoints: 41.5, awayPoints: 38.25 }

describe('applyScoreEdit', () => {
    it('keeps the saved away score when only the home score is edited', () => {
        const draft = applyScoreEdit(undefined, saved, 'home', '50')

        expect(draft).toEqual({ home: '50', away: String(saved.awayPoints) })
    })

    it('keeps the saved home score when only the away score is edited', () => {
        const draft = applyScoreEdit(undefined, saved, 'away', '12')

        expect(draft).toEqual({ home: String(saved.homePoints), away: '12' })
    })

    it('keeps an earlier unsaved edit when the other score is edited', () => {
        const first = applyScoreEdit(undefined, saved, 'home', '50')
        const second = applyScoreEdit(first, saved, 'away', '12')

        expect(second).toEqual({ home: '50', away: '12' })
    })
})
