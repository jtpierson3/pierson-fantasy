import { applyLineupDrop } from '@/lib/lineupMoves'
import { MAX_RESERVES, MAX_SUBS } from '@/lib/leagueRules'

function squadPlayer(id: string, rosterSlot: string, slotOrder: number) {
    return { id, rosterSlot, slotOrder }
}

// 4-1-4-1 Shows as rows of 1 (GK), 4 (DEF), 3 (MID), and 3 (ATT) slots
const formation = '4-1-4-1'

function dropOnto(overId: string, players: ReturnType<typeof squadPlayer>[], activePlayerId = 'active') {
    return applyLineupDrop({ players, activePlayerId, overId, formation })
}

function findPlayer(players: ReturnType<typeof squadPlayer>[], id: string) {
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
        expect(findPlayer(result, 'active')).toEqual({ id: 'active', rosterSlot: 'STARTER', slotOrder: expectedIndex })
    })

    it('leaves the other players as they were', () => {
        const other = squadPlayer('other', 'STARTER', 3)
        const result = dropOnto('pitch-GK-0', [reserve, other])
        expect(findPlayer(result, 'other')).toEqual(other)
    })

    it('does not change the players it was given', () => {
        dropOnto('pitch-GK-0', [reserve])
        expect(reserve).toEqual({ id: 'active', rosterSlot: 'RESERVE', slotOrder: 1 })
    })
})

describe('applyLineupDrop onto an empty sub slot', () => {
    it('gives the lowest free sub position, filling a gap', () => {
        const players = [
            squadPlayer('active', 'RESERVE', 1),
            squadPlayer('sub-one', 'SUB', 1),
            squadPlayer('sub-three', 'SUB', 3),
        ]
        expect(findPlayer(dropOnto('sub-0', players), 'active')).toEqual({ id: 'active', rosterSlot: 'SUB', slotOrder: 2 })
    })

    it('does not count the dragged sub\'s own old position as taken', () => {
        const players = [squadPlayer('active', 'SUB', 1), squadPlayer('sub-two', 'SUB', 2)]
        expect(findPlayer(dropOnto('sub-3', players), 'active')?.slotOrder).toBe(1)
    })

    it('gives the position just past the last one when the subs are full', () => {
        const fullSubs = Array.from({ length: MAX_SUBS }, (_, index) => squadPlayer(`sub-${index}`, 'SUB', index + 1))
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
        expect(findPlayer(dropOnto('reserve-0', players), 'active')).toEqual({ id: 'active', rosterSlot: 'RESERVE', slotOrder: 2 })
    })

    it('gives the psoition just past the last one when the reserves are full', () => {
        const fullReserves = Array.from({ length: MAX_RESERVES }, (_, index) =>
            squadPlayer(`reserve-${index}`, 'RESERVE', index + 1)
        )
        const players = [squadPlayer('active', 'SUB', 1), ...fullReserves]
        expect(findPlayer(dropOnto('reserve-0', players), 'active')?.slotOrder).toBe(MAX_RESERVES + 1)
    })
})

describe('applyLineupDrop onto an IR slot', () => {
    it('puts the player on IR with order 0', () => {
        const players = [squadPlayer('active', 'STARTER', 4)]
        expect(findPlayer(dropOnto('ir-0', players), 'active')).toEqual({ id: 'active', rosterSlot: 'IR', slotOrder: 0 })
    })
})
