import { describe, it, expect } from 'vitest'
import { nextOpenOrder, normalizeSlotOrder } from './slotOrder'
import { MAX_SUBS } from '@/lib/leagueRules'

describe('nextOpenOrder', () => {
    it('returns 1 for an empty list', () => {
        expect(nextOpenOrder([], 5)).toBe(1)
    })

    it('returns max + 1 when every position is taken', () => {
        expect(nextOpenOrder([1, 2, 3, 4, 5], 5)).toBe(6)
    })

    it('refills a gap instead of using length + 1 (the Harry Wilson case)', () => {
        expect(nextOpenOrder([1, 3, 4, 5], 5)).toBe(2)
    })

    it('fills a gap at the front', () => {
        expect(nextOpenOrder([2, 3], 5)).toBe(1)
    })

    it('ignores duplicates and out-of-range values', () => {
        expect(nextOpenOrder([1, 1, 0, 9, -3], 5)).toBe(2)
    })
})

function lineupPlayer(id: string, rosterSlot: string, slotOrder: number) {
    return { id, rosterSlot, slotOrder }
}

describe('normalizeSlotOrder (starters)', () => {
    const starterSlotCount = 11

    it('keeps starters whose slot index is valid and unique', () => {
        const players = [lineupPlayer('a', 'STARTER', 0), lineupPlayer('b', 'STARTER', 7)]
        expect(normalizeSlotOrder(players, starterSlotCount)).toEqual(players)
    })

    it('moves the second of two starters sharing a slot to the first open slot', () => {
        const players = [lineupPlayer('a', 'STARTER', 0), lineupPlayer('b', 'STARTER', 0)]
        const result = normalizeSlotOrder(players, starterSlotCount)
        expect(result.map(player => player.slotOrder)).toEqual([0, 1])
    })

    it('moves a starter whose slot index is past the last slot to the first open slot', () => {
        const players = [lineupPlayer('a', 'STARTER', 0), lineupPlayer('b', 'STARTER', starterSlotCount)]
        const result = normalizeSlotOrder(players, starterSlotCount)
        expect(result[1].slotOrder).toBe(1)
    })

    it('moves a starter with a negative slot index to the first open slot', () => {
        const players = [lineupPlayer('a', 'STARTER', -1)]
        expect(normalizeSlotOrder(players, starterSlotCount)[0].slotOrder).toBe(0)
    })

    it('keeps the first starter on a slot index and moves the later one, whatever the array order', () => {
        const players = [lineupPlayer('b', 'STARTER', 3), lineupPlayer('a', 'STARTER', 3)]
        const result = normalizeSlotOrder(players, starterSlotCount)
        expect(result.find(player => player.id === 'b')?.slotOrder).toBe(3)
        expect(result.find(player => player.id === 'a')?.slotOrder).toBe(0)
    })

    it('gives a 12th starter the index just past the last slot', () => {
        const players = Array.from({ length: starterSlotCount +1 }, (_, index) =>
            lineupPlayer(`p${index}`, 'STARTER', 0)
        )
        const result = normalizeSlotOrder(players, starterSlotCount)
        expect(result.map(player => player.slotOrder)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
    })

    it('leaves players who are not starters alone', () => {
        const players = [lineupPlayer('a', 'IR', 0), lineupPlayer('b', 'STARTER', 0)]
        expect(normalizeSlotOrder(players, starterSlotCount)[0]).toEqual(players[0])
    })

    it('returns new objects and does not change the players it was given', () => {
        const players = [lineupPlayer('a', 'STARTER', 0), lineupPlayer('b', 'STARTER', 0)]
        normalizeSlotOrder(players, starterSlotCount)
        expect(players[1].slotOrder).toBe(0)
    })
})

describe('normalizeSlotOrder (subs)', () => {
    const starterSlotCount = 11

    it('keeps subs whose position is valid and unique', () => {
        const players = [lineupPlayer('a', 'SUB', 1), lineupPlayer('b', 'SUB', MAX_SUBS)]
        expect(normalizeSlotOrder(players, starterSlotCount)).toEqual(players)
    })

    it('gives a sub at position 0 the lowest free position since subs start at 1', () => {
        const players = [lineupPlayer('a', 'SUB', 0)]
        expect(normalizeSlotOrder(players, starterSlotCount)[0].slotOrder).toBe(1)
    })

    it('moves a sub past the last position to the lowest free position', () => {
        const players = [lineupPlayer('a', 'SUB', 2), lineupPlayer('b', 'SUB', MAX_SUBS + 1)]
        const result = normalizeSlotOrder(players, starterSlotCount)
        expect(result[1].slotOrder).toBe(1)
    })

    it('moves the second of two subs sharing a position to the lowest free position', () => {
        const players = [lineupPlayer('a', 'SUB', 1), lineupPlayer('b', 'SUB', 1)]
        const result = normalizeSlotOrder(players, starterSlotCount)
        expect(result.map(player => player.slotOrder)).toEqual([1, 2])
    })

    it('fills a gap left in the middle of the positions', () => {
        const players = [lineupPlayer('a', 'SUB', 1), lineupPlayer('b', 'SUB', 3), lineupPlayer('c', 'SUB', 0)]
        const result = normalizeSlotOrder(players, starterSlotCount)
        expect(result.find(player => player.id === 'c')?.slotOrder).toBe(2)
    })

    it('gives one sub too many thte position just past the last one', () => {
        const players = Array.from({ length: MAX_SUBS + 1 }, (_, index) =>
            lineupPlayer(`p${index}`, 'SUB', 0)
        )
        const result = normalizeSlotOrder(players, starterSlotCount)
        const expectedOrders = Array.from({ length: MAX_SUBS + 1 }, (_, index) => index + 1)
        expect(result.map(player => player.slotOrder)).toEqual(expectedOrders)
    })

    it('numbers subs separately from starters', () => {
        const players = [lineupPlayer('a', 'STARTER', 1), lineupPlayer('b', 'SUB', 1)]
        expect(normalizeSlotOrder(players, starterSlotCount)).toEqual(players)
    })
})
