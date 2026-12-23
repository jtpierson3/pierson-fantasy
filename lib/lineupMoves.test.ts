import { applyLineupDrop } from '@/lib/lineupMoves'
import { MAX_RESERVES, MAX_SUBS } from '@/lib/leagueRules'
import { COMPETITIONS } from './sportmonksConstants';

type SquadPlayer = ReturnType<typeof squadPlayer>

function squadPlayer(
    id: string,
    rosterSlot: string,
    slotOrder: number,
    { playerId = 1, eligible = true }: { playerId?: number; eligible?: boolean } = {}
) {
    const leagueId = eligible ? COMPETITIONS.premier_league.leagueId : COMPETITIONS.championship.leagueId
    return { id, rosterSlot, slotOrder, player: { id: playerId, team: { leagueId } } }
}

// 4-1-4-1 Shows as rows of 1 (GK), 4 (DEF), 3 (MID), and 3 (ATT) slots
const formation = '4-1-4-1'

function dropOnto(
    overId: string,
    players: SquadPlayer[],
    { sidelinedPlayerIds = [] as number[], activePlayerId = 'active' } = {}
) {
    return applyLineupDrop({
        players,
        activePlayerId,
        overId,
        formation,
        isSidelined: playerId => sidelinedPlayerIds.includes(playerId),
    })
}

function findPlayer(players: SquadPlayer[], id: string) {
    return players.find(player => player.id === id)
}

describe('applyLineupDrop onto an empty pitch slot', () => {
    const reserve = squadPlayer('active', 'RESERVE', 1)

    it.each([
        ['the goalkeeper slot', 'pitch-GK-0', 0],
        ['the first defender slot', 'pitch-DEF-0', 1],
        ['the last defender slot', 'pitch-DEF-3', 4],
        ['the middle midfield slot', 'pitch-MID-1', 6],
        ['the last attacking slot', 'pitch-ATT-2', 10],
    ])('makes the player a starter at the index of %s', (_name, slotId, expectedIndex) => {
        const result = dropOnto(slotId, [reserve])
        expect(findPlayer(result, 'active')).toMatchObject({ id: 'active', rosterSlot: 'STARTER', slotOrder: expectedIndex })
    })

    it('leaves the other players as they were', () => {
        const other = squadPlayer('other', 'STARTER', 3)
        const result = dropOnto('pitch-GK-0', [reserve, other])
        expect(findPlayer(result, 'other')).toMatchObject(other)
    })

    it('does not change the players it was given', () => {
        dropOnto('pitch-GK-0', [reserve])
        expect(reserve).toMatchObject({ id: 'active', rosterSlot: 'RESERVE', slotOrder: 1 })
    })
})

describe('applyLineupDrop onto an empty sub slot', () => {
    it('gives the lowest free sub position, filling a gap', () => {
        const players = [
            squadPlayer('active', 'RESERVE', 1),
            squadPlayer('sub-one', 'SUB', 1),
            squadPlayer('sub-three', 'SUB', 3),
        ]
        expect(findPlayer(dropOnto('sub-0', players), 'active')).toMatchObject({ id: 'active', rosterSlot: 'SUB', slotOrder: 2 })
    })

    it('does not count the dragged sub\'s own old position as taken', () => {
        const players = [squadPlayer('active', 'SUB', 1), squadPlayer('sub-two', 'SUB', 2)]
        expect(findPlayer(dropOnto('sub-3', players), 'active')?.slotOrder).toBe(1)
    })

    it('gives the position just past the last one when the subs are full', () => {
        const fullSubs = Array.from({ length: MAX_SUBS }, (_, index) => squadPlayer(`bench-${index}`, 'SUB', index + 1))
        const players = [squadPlayer('active', 'RESERVE', 1), ...fullSubs]
        expect(findPlayer(dropOnto('sub-0', players), 'active')?.slotOrder).toBe(MAX_SUBS + 1)
    })
})

describe('applyLineupDrop onto an empty reserve slot', () => {
    it('gives the lowest free reserve position, filling a gap', () => {
        const players = [
            squadPlayer('active', 'SUB', 1),
            squadPlayer('reserve-one', 'RESERVE', 1),
            squadPlayer('reserve-three', 'RESERVE', 3),
        ]
        expect(findPlayer(dropOnto('reserve-0', players), 'active')).toMatchObject({ id: 'active', rosterSlot: 'RESERVE', slotOrder: 2 })
    })

    it('gives the position just past the last one when the reserves are full', () => {
        const fullReserves = Array.from({ length: MAX_RESERVES }, (_, index) =>
            squadPlayer(`spare-${index}`, 'RESERVE', index + 1)
        )
        const players = [squadPlayer('active', 'SUB', 1), ...fullReserves]
        expect(findPlayer(dropOnto('reserve-0', players), 'active')?.slotOrder).toBe(MAX_RESERVES + 1)
    })
})

describe('applyLineupDrop onto an IR slot', () => {
    it('puts the player on IR with order 0', () => {
        const players = [squadPlayer('active', 'STARTER', 4)]
        expect(findPlayer(dropOnto('ir-0', players, { sidelinedPlayerIds: [1] }), 'active'))
            .toMatchObject({ id: 'active', rosterSlot: 'IR', slotOrder: 0 })
    })
})

describe('applyLineupDrop refusing a drop', () => {
    it.each(['pitch-GK-0', 'sub-0', 'ir-0'])(
        'does not let a player who is not in the Premier League onto %s',
        slotId => {
            const players = [squadPlayer('active', 'RESERVE', 1, { eligible: false })]
            expect(dropOnto(slotId, players, { sidelinedPlayerIds: [1]})).toBe(players)
        }
    )

    it('lets a player who is not in the Premier League onto a reserve slot', () => {
        const players = [squadPlayer('active', 'RESERVE', 1, { eligible: false })]
        expect(findPlayer(dropOnto('reserve-3', players), 'active')).toMatchObject({ rosterSlot: 'RESERVE' })
    })

    it('does not let a player who is not sidelined onto an IR slot', () => {
        const players = [squadPlayer('active', 'STARTER', 4)]
        expect(dropOnto('ir-0', players, { sidelinedPlayerIds: [] })).toBe(players)
    })

    it('does nothing when a player is dropped on itself', () => {
        const players = [squadPlayer('active', 'STARTER', 4)]
        expect(dropOnto('active', players)).toBe(players)
    })

    it('does nothing when the target is not a known slot or player', () => {
        const players = [squadPlayer('active', 'STARTER', 4)]
        expect(dropOnto('nowhere', players)).toBe(players)
    })

    it('does nothing when the dragged player is not in the list', () => {
        const players = [squadPlayer('other', 'STARTER', 4)]
        expect(dropOnto('sub-0', players)).toBe(players)
    })

    it('does nothing for a pitch slot the formation does not have', () => {
        const players = [squadPlayer('active', 'RESERVE', 1)]
        expect(dropOnto('ptich-GK-5', players)).toBe(players)
    })
})

describe('applyLineupDrop onto another player', () => {
    it('swaps the two players slots and orders', () => {
        const players = [squadPlayer('active', 'STARTER', 4), squadPlayer('other', 'SUB', 2)]
        const result = dropOnto('other', players)
        expect(findPlayer(result, 'active')).toMatchObject({ rosterSlot: 'SUB', slotOrder: 2 })
        expect(findPlayer(result, 'other')).toMatchObject({ rosterSlot: 'STARTER', slotOrder: 4 })
    })

    it('leaves everyone else as they were', () => {
        const bystander = squadPlayer('bystander', 'RESERVE', 1)
        const players = [squadPlayer('active', 'STARTER', 4), squadPlayer('other', 'SUB', 2), bystander]
        expect(findPlayer(dropOnto('other', players), 'bystander')).toBe(bystander)
    })

    it.each(['STARTER', 'SUB', 'IR']) (
        'does not let a player who is not in the Premier League swap into a %s slot',
        rosterSlot => {
            const players = [
                squadPlayer('active', 'RESERVE', 1, { eligible: false }),
                squadPlayer('other', rosterSlot, 1, { playerId: 2 }),
            ]
            expect(dropOnto('other', players, { sidelinedPlayerIds: [1] })).toBe(players)
        }
    )

    it('lets a player who is not in the Premier League swap with a reserve', () => {
        const players = [
            squadPlayer('active', 'RESERVE', 1, { eligible: false }),
            squadPlayer('other', 'RESERVE', 2, { playerId: 2 }),
        ]
        expect(findPlayer(dropOnto('other', players), 'active')).toMatchObject({ slotOrder: 2 })
    })

    it('does not let a player who is not sidelined swap into IR', () => {
        const players = [squadPlayer('active', 'STARTER', 4), squadPlayer('other', 'IR', 0, { playerId: 2 })]
        expect(dropOnto('other', players, { sidelinedPlayerIds: [] })).toBe(players)
    })

    it('lets a sidelined player swap into IR', () => {
        const players = [squadPlayer('active', 'STARTER', 4), squadPlayer('other', 'IR', 0, { playerId: 2 })]
        const result = dropOnto('other', players, { sidelinedPlayerIds: [1] })
        expect(findPlayer(result, 'active')).toMatchObject({ rosterSlot: 'IR', slotOrder: 0 })
    })
})
