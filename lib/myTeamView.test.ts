import {
    buildBidStatuses,
    buildClaimStatuses,
    buildSidelinedLookup,
    computeAvailableFunds,
    getFixtureQueryWindow,
    applySnapshotToRoster,
} from './myTeamView'
import type { LeagueBid, LeagueClaim } from '@/lib/waiverContext'
import type { RosterSlot } from '@prisma/client'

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

function pendingClaim(overrides: Partial<Parameters<typeof buildClaimStatuses>[0]['claims'][number]> = {}) {
    return {
        id: 'claim-1',
        rank: 1,
        status: 'pending',
        submittedAt: new Date('2026-12-14T15:30:00.000Z'),
        playerToAdd: { id: 7, display_name: 'Bukayo Saka', image_path: 'https://example.com/saka.png' },
        playerToDrop: { display_name: 'Kai Havertz' },
        ...overrides
    }
}

function leagueClaim(overrides: Partial<LeagueClaim> = {}): LeagueClaim {
    return { playerToAddId: 7, fantasyTeamId: 'team-other', ...overrides}
}

const waiverOrder = new Map([['team-me', 1], ['team-other', 2]])

function claimStatusesFor(overrides: Partial<Parameters<typeof buildClaimStatuses>[0]> = {}) {
    return buildClaimStatuses({
        myTeamId: 'team-me',
        claims: [pendingClaim()],
        leagueClaims: [],
        leagueBids: [],
        waiverOrder,
        ...overrides,
    })
}

describe('buildClaimStatuses', () => {
    it('copies the claim and the player details into the status', () => {
        const [status] = claimStatusesFor()
        expect(status).toEqual({
            id: 'claim-1',
            rank: 1,
            status: 'pending',
            submittedAt: '2026-12-14T15:30:00.000Z',
            player: { id: 7, display_name: 'Bukayo Saka', image_path: 'https://example.com/saka.png' },
            playerToDrop: { display_name: 'Kai Havertz' },
            badge: 'only-claim',
            currentHighBid: null,
            currentHighBidderName: null,
            myBidAmount: null,
            hasForeignBid: false,
        })
    })

    it('keeps playerToDrop null when the claim drops nobody', () => {
        const [status] = claimStatusesFor({ claims: [pendingClaim({ playerToDrop: null })] })
        expect(status.playerToDrop).toBeNull()
    })

    it('is leading when anohter team wants the player but is later in the waiver line', () => {
        const [status] = claimStatusesFor({ leagueClaims: [leagueClaim()] })
        expect(status.badge).toBe('leading')
    })

    it('is losing when another team wants the player and is earlier in the waiver line', () => {
        const [status] = claimStatusesFor({
            leagueClaims: [leagueClaim()],
            waiverOrder: new Map([['team-other', 1], ['team-me', 2]]),
        })
        expect(status.badge).toBe('losing')
    })

    it('puts a team that is missing from the waiver order last in line', () => {
        const meMissing = claimStatusesFor({
            leagueClaims: [leagueClaim()],
            waiverOrder: new Map([['team-other', 1]]),
        })
        const otherMissing = claimStatusesFor({
            leagueClaims: [leagueClaim()],
            waiverOrder: new Map([['team-me', 1]]),
        })
        expect(meMissing[0].badge).toBe('losing')
        expect(otherMissing[0].badge).toBe('leading')
    })

    it('is losing to a bid when another team has the highest bid on the player', () => {
        const [status] = claimStatusesFor({
            leagueBids: [leagueBid({ amount: 5_000_000, fantasyTeamId: 'team-other', fantasyTeamName: 'Toon Army' })]
        })
        expect(status.badge).toBe('losing-to-bid')
        expect(status.hasForeignBid).toBe(true)
        expect(status.currentHighBid).toBe(5_000_000)
        expect(status.currentHighBidderName).toBe('Toon Army')
        expect(status.myBidAmount).toBeNull()
    })

    it('shows my own bid when I hold the highest bid on the player', () => {
        const [status] = claimStatusesFor({
            leagueBids: [
                leagueBid({ amount: 3_000_000 }),
                leagueBid({ amount: 2_000_000, fantasyTeamId: 'team-other', fantasyTeamName: 'Toon Army' }),
            ],
        })
        expect(status.hasForeignBid).toBe(false)
        expect(status.myBidAmount).toBe(3_000_000)
        expect(status.currentHighBid).toBe(3_000_000)
        expect(status.currentHighBidderName).toBe('Gunner Gang')
    })

    it('ignores claims and bids on other players', () => {
        const [status] = claimStatusesFor({
            leagueClaims: [leagueClaim({ playerToAddId: 8 })],
            leagueBids: [leagueBid({ playerId: 8, amount: 9_000_000, fantasyTeamId: 'team-other', fantasyTeamName: 'Toon Army' })],
        })
        expect(status.badge).toBe('only-claim')
        expect(status.hasForeignBid).toBe(false)
    })

    it('returns one status per claim, in the order given', () => {
        const statuses = claimStatusesFor({
            claims: [
                pendingClaim({ id: 'claim-1', rank: 1 }),
                pendingClaim({ id: 'claim-2', rank: 2 }),
            ],
        })
        expect(statuses.map(status => status.id)).toEqual(['claim-1', 'claim-2'])
    })
})

function gameweekRange(overrides: Partial<Parameters<typeof getFixtureQueryWindow>[0][number]> = {}) {
    return {
        competition: 'premier_league' as const,
        startDate: new Date('2026-12-01T00:00:00.000Z'),
        endDate: new Date('2026-12-07T23:59:59.000Z'),
        ...overrides,
    }
}

describe('getFixtureQueryWindow', () => {
    it('returns null when there are no gameweeks', () => {
        expect(getFixtureQueryWindow([])).toBeNull()
    })

    it('uses the gameweek dates as the window for a single gameweek', () => {
        const gameweek = gameweekRange()
        expect(getFixtureQueryWindow([gameweek])).toEqual({
            fixtureKeys: ['premier_league'],
            rangeStart: new Date('2026-12-01T00:00:00.000Z'),
            rangeEnd: new Date('2026-12-07T23:59:59.000Z'),
        })
    })

    it('spans from the earliest start to the lastest end whatever order the gameweeks come in', () => {
        const window = getFixtureQueryWindow([
            gameweekRange({
                startDate: new Date('2026-12-08T00:00:00.000Z'),
                endDate: new Date('2026-12-14T23:59:59.000Z'),
            }),
            gameweekRange({
                startDate: new Date('2026-12-01T00:00:00.000Z'),
                endDate: new Date('2026-12-07T23:59:59.000Z'),
            }),
            gameweekRange({
                startDate: new Date('2026-12-15T00:00:00.000Z'),
                endDate: new Date('2026-12-21T23:59:59.000Z'),
            }),
        ])
        expect(window?.rangeStart).toEqual(new Date('2026-12-01T00:00:00.000Z'))
        expect(window?.rangeEnd).toEqual(new Date('2026-12-21T23:59:59.000Z'))
    })

    it('lists each competition fixture key once', () => {
        const window = getFixtureQueryWindow([
            gameweekRange({ competition: 'premier_league' }),
            gameweekRange({ competition: 'premier_league' }),
            gameweekRange({ competition: 'league_cup' }),
        ])
        expect(window?.fixtureKeys).toEqual(['premier_league', 'carabao_cup'])
    })

    it('maps the domestic cup to the FA Cup fixture key', () => {
        const window = getFixtureQueryWindow([gameweekRange({ competition: 'domestic_cup' })])
        expect(window?.fixtureKeys).toEqual(['fa_cup'])
    })
})

function rosterPlayer(overrides: Partial<{ id: string; playerId: number; rosterSlot: RosterSlot; slotOrder: number }> = {}) {
    return {
        id: 'row-1',
        playerId: 7,
        rosterSlot: 'RESERVE' as RosterSlot,
        slotOrder: 0,
        displayName: 'Bukayo Saka',
        ...overrides,
    }
}

function rosterTeam(players: ReturnType<typeof rosterPlayer>[], formation = '4-4-2') {
    return { id: 'team-me', name: 'Gunner Gang', formation, players }
}

describe('applySnapshotToRoster', () => {
    it('puts players from the snapshot into the slot and order they were locked in', () => {
        const team = rosterTeam([rosterPlayer({ id: 'row-1', playerId: 7 })])
        const result = applySnapshotToRoster(team, {
            formation: '4-4-2',
            players: [{ playerId: 7, rosterSlot: 'STARTER', slotOrder: 3 }],
        })
        expect(result.players[0]).toMatchObject({ rosterSlot: 'STARTER', slotOrder: 3 })
    })

    it('makes a player added since the snapshot an unassigned reserve', () => {
        const team = rosterTeam([rosterPlayer({ id: 'row-2', playerId: 8, rosterSlot: 'STARTER', slotOrder: 2 })])
        const result = applySnapshotToRoster(team, {
            formation: '4-4-2',
            players: [{ playerId: 7, rosterSlot: 'STARTER', slotOrder: 3 }],
        })
        expect(result.players[0]).toMatchObject({ rosterSlot: 'RESERVE', slotOrder: 0 })
    })

    it('leaves out players who were in the snapshot but are no longer on the team', () => {
        const team = rosterTeam([rosterPlayer({ id: 'row-1', playerId: 7 })])
        const result = applySnapshotToRoster(team, {
            formation: '4-4-2',
            players: [
                { playerId: 7, rosterSlot: 'SUB', slotOrder: 1 },
                { playerId: 9, rosterSlot: 'STARTER', slotOrder: 0 },
            ],
        })
        expect(result.players.map(player => player.playerId)).toEqual([7])
    })

    it('keeps the other fields on the team and on each player', () => {
        const team = rosterTeam([rosterPlayer()])
        const result = applySnapshotToRoster(team, {
            formation: '4-4-2',
            players: [{ playerId: 7, rosterSlot: 'SUB', slotOrder: 1 }],
        })
        expect(result.name).toBe('Gunner Gang')
        expect(result.players[0].displayName).toBe('Bukayo Saka')
    })

    it('uses the formation from the snapshot', () => {
        const team = rosterTeam([rosterPlayer()], '4-4-2')
        const result = applySnapshotToRoster(team, {
            formation: '3-5-2',
            players: [{ playerId: 7, rosterSlot: 'SUB', slotOrder: 1 }],
        })
        expect(result.formation).toBe('3-5-2')
    })

    it('keeps the team formation and resets everyone to reserve when there is no snapshot', () => {
        const team = rosterTeam(
            [rosterPlayer({ rosterSlot: 'STARTER', slotOrder: 4 })],
            '4-3-3'
        )
        const result = applySnapshotToRoster(team, null)
        expect(result.formation).toBe('4-3-3')
        expect(result.players[0]).toMatchObject({ rosterSlot: 'RESERVE', slotOrder: 0 })
    })
})
