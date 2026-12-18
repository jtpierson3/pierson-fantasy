import { buildSidelinedLookup, computeAvailableFunds } from './myTeamView'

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
