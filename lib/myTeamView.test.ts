import {
    buildBidStatuses,
    buildSidelinedLookup,
    computeAvailableFunds,
} from './myTeamView'
import type { LeagueBid } from '@/lib/waiverContext'

describe('computeAvailableFunds', () => {
    it('subtracts the total of the pending bids from the balance', () => {
        const pendingBids = [{ amount: 3_000_000 }, { amount: 2_500_000 }]
        expect(computeAvailableFunds(10_000_000, pendingBids)).toBe(4_500_000)
    })

    it('leaves the balance untouched when there are no pending bids', () => {
        expect(computeAvailableFunds(10_000_000, [])).toBe(10_000_000)
    })

    it('leaves nothing available when the bids add up to exactly the balance', () => {
        const pendingBids = [{ amount: 6_000_000 }, { amount: 4_000_000 }]
        expect(computeAvailableFunds(10_000_000, pendingBids)).toBe(0)
    })

    it('goes negative when the pending bids exceed the balance', () => {
        const pendingBids = [{ amount: 7_000_000 }, { amount: 4_000_000 }]
        expect(computeAvailableFunds(10_000_000, pendingBids)).toBe(-1_000_000)
    })
})

describe('buildSidelinedLookup', () => {
    it('keys each player by id and turns the end date into an ISO string', () => {
        const sidelinedMap = new Map([
            [7, {
                category: 'injury',
                typeName: 'Hamstring Injury',
                endDate: new Date('2026-12-20T00:00:00.000Z'),
                gamesMissed: 3,
            }]
        ])
        expect(buildSidelinedLookup(sidelinedMap)).toEqual({
            7: { category: 'injury', typeName: 'Hamstring Injury', endDate: '2026-12-20T00:00:00.000Z' },
        })
    })

    it('keeps a missing end date as null', () => {
        const sidelinedMap = new Map([
            [9, { category: 'suspended', typeName: 'Red Card', endDate: null, gamesMissed: 1 }],
        ])
        expect(buildSidelinedLookup(sidelinedMap)[9].endDate).toBeNull()
    })

    it('does not pass games missed through to the page', () => {
        const sidelinedMap = new Map([
            [7, { category: 'injury', typeName: 'Knee Injury', endDate: null, gamesMissed: 5 }],
        ])
        expect(buildSidelinedLookup(sidelinedMap)[7]).not.toHaveProperty('gamesMissed')
    })

    it('keeps every sidelined player', () => {
        const sidelinedMap = new Map([
            [7, { category: 'injury', typeName: 'Knee Injury', endDate: null, gamesMissed: 2 }],
            [9, { category: 'suspended', typeName: 'Red Card', endDate: null, gamesMissed: 1 }],
        ])
        expect(Object.keys(buildSidelinedLookup(sidelinedMap))).toEqual(['7', '9'])
    })

    it('returns an empty record when nobody is sidelined', () => {
        expect(buildSidelinedLookup(new Map())).toEqual({})
    })
})

const myTeam = { id: 'team-me', name: 'Gunner Gang' }

function pendingBid(overrides: Partial<Parameters<typeof buildBidStatuses>[0]['bids'][number]> = {}) {
    return {
        id: 'bid-1',
        playerId: 7,
        amount: 3_000_000,
        player: { display_name: 'Bukayo Saka', image_path: 'https://example.com/saka.png' },
        ...overrides,
    }
}

function leagueBid(overrides: Partial<LeagueBid> = {}): LeagueBid {
    return {
        playerId: 7,
        amount: 3_000_000,
        fantasyTeamId: 'team-me',
        fantasyTeamName: 'Gunner Gang',
        ...overrides,
    }
}

describe('buildBidStatuses', () => {
    it('copies the bid and the player details into the status', () => {
        const [status] = buildBidStatuses({
            myTeam,
            bids: [pendingBid()],
            leagueBids: [leagueBid()],
        })
        expect(status).toMatchObject({
            id: 'bid-1',
            playerId: 7,
            playerName: 'Bukayo Saka',
            playerImage: 'https://example.com/saka.png',
            myAmount: 3_000_000,
        })
    })

    it('says I am winning when my bid is the highest on the player', () => {
        const [status] = buildBidStatuses({
            myTeam,
            bids: [pendingBid()],
            leagueBids: [
                leagueBid(),
                leagueBid({ amount: 2_000_000, fantasyTeamId: 'team-other', fantasyTeamName: 'Toon Army' }),
            ],
        })
        expect(status.isWinning).toBe(true)
        expect(status.currentHighAmount).toBe(3_000_000)
        expect(status.currentHighBidderName).toBe('Gunner Gang')
    })

    it('shows who is ahead and by how much when another team bids higher', () => {
        const [status] = buildBidStatuses({
            myTeam,
            bids: [pendingBid()],
            leagueBids: [
                leagueBid(),
                leagueBid({ amount: 5_000_000, fantasyTeamId: 'team-other', fantasyTeamName: 'Toon Army' }),
            ],
        })
        expect(status.isWinning).toBe(false)
        expect(status.currentHighAmount).toBe(5_000_000)
        expect(status.currentHighBidderName).toBe('Toon Army')
    })

    it('ignores higher bids on other players', () => {
        const [status] = buildBidStatuses({
            myTeam,
            bids: [pendingBid()],
            leagueBids: [
                leagueBid(),
                leagueBid({ playerId: 8, amount: 9_000_000, fantasyTeamId: 'team-other', fantasyTeamName: 'Toon Army' }),
            ],
        })
        expect(status.isWinning).toBe(true)
        expect(status.currentHighAmount).toBe(3_000_000)
    })

    it('falls back to my own amount and team name when no league bid is found', () => {
        const [status] = buildBidStatuses({
            myTeam,
            bids: [pendingBid()],
            leagueBids: [],
        })
        expect(status.currentHighAmount).toBe(3_000_000)
        expect(status.currentHighBidderName).toBe('Gunner Gang')
    })

    it('returns one status per bid, in the order given', () => {
        const statuses = buildBidStatuses({
            myTeam,
            bids: [
                pendingBid({ id: 'bid-1', playerId: 7 }),
                pendingBid({ id: 'bid-2', playerId: 8 }),
            ],
            leagueBids: [],
        })
        expect(statuses.map(status => status.id)).toEqual(['bid-1', 'bid-2'])
    })
})
