import { computeAvailableFunds } from './myTeamView'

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