import { getContestantTribe, type EpisodeRef } from './survivorHelpers'

const redTribe = { color: 'red', name: 'Red' }
const blueTribe = { color: 'blue', name: 'Blue' }
const goldTribe = { color: 'gold', name: 'Gold' }

const episodes: EpisodeRef[] = [
    { id: 'episode-1', number: 1 },
    { id: 'episode-2', number: 2 },
    { id: 'episode-3', number: 3 },
]

type Membership = {
    isCurrent: boolean
    episodeId: string | null
    tribe: { color: string; name: string }
}

const startingMembership: Membership = { isCurrent: false, episodeId: null, tribe: redTribe }
const swapMembership: Membership = { isCurrent: false, episodeId: 'episode-2', tribe: blueTribe }
const mergeMembership: Membership = { isCurrent: true, episodeId: 'episode-3', tribe: goldTribe }

function buildContestant(status: string, tribeMemberships: Membership[]) {
    return { status, tribeMemberships }
}

describe('getContestantTribe at a specific episode', () => {
    const contestant = buildContestant('active', [startingMembership, swapMembership, mergeMembership])

    it('returns the starting tribe before any tribe change', () => {
        expect(getContestantTribe(contestant, episodes, 1)).toEqual(redTribe)
    })

    it('ignores membership from later episodes', () => {
        expect(getContestantTribe(contestant, episodes, 2)).toEqual(blueTribe)
    })

    it('returns the latest membership once every change has happened', () => {
        expect(getContestantTribe(contestant, episodes, 3)).toEqual(goldTribe)
    })

    it('uses episode context even for an eliminated contestant', () => {
        const eliminated = buildContestant('eliminated', [startingMembership, swapMembership, mergeMembership])
        expect(getContestantTribe(eliminated, episodes, 2)).toEqual(blueTribe)
    })

    it('treats a membership with an unknown episodeId as always included', () => {
        const unknownEpisode = buildContestant('active', [
            startingMembership,
            { isCurrent: true, episodeId: 'episode-missing', tribe: blueTribe },
        ])
        expect(getContestantTribe(unknownEpisode, episodes, 1)).toEqual(blueTribe)
    })

    it('returns null when there are no memberships', () => {
        expect(getContestantTribe(buildContestant('active', []), episodes, 2)).toBeNull()
    })
})

describe('getContestantTribe without an episode', () => {
    it.each(['eliminated', 'jury', 'medevac', 'quit', 'finalist', 'winner' ])(
        'returns the last membership for an inactive contestant (%s)',
        status => {
            const contestant = buildContestant(status, [startingMembership, swapMembership])
            expect(getContestantTribe(contestant)).toEqual(blueTribe)
        }
    )

    it('returns the current membership for an active contestant', () => {
        const contestant = buildContestant('active', [
            { ...startingMembership, isCurrent: true },
            swapMembership,
        ])
        expect(getContestantTribe(contestant)).toEqual(redTribe)
    })

    it('returns null for an active contestant with no current membership', () => {
        const contestant = buildContestant('active', [startingMembership, swapMembership])
        expect(getContestantTribe(contestant)).toBeNull()
    })

    it('returns null when there are no memberships', () => {
        expect(getContestantTribe(buildContestant('eliminated', []))).toBeNull()
        expect(getContestantTribe(buildContestant('active', []))).toBeNull()
    })
})

describe('getContestantTribe urrent quirks (pinned, not endorsed)', () => {
    it('treats episode number 0 as "no episode given"', () => {
        const contestant = buildContestant('active', [
            { ...startingMembership, isCurrent: true },
            swapMembership,
        ])
        expect(getContestantTribe(contestant, episodes, 0)).toEqual(redTribe)
    })

    it('depends on array order: the last eligibility membership wins, nothing is sorted', () => {
        const outOfOrder = buildContestant('active', [swapMembership, startingMembership])
        expect(getContestantTribe(outOfOrder, episodes, 2)).toEqual(redTribe)
    })
})
