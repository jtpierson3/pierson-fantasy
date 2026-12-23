import type { WaiverClaimBadge } from '@/lib/waiverClaimStatus'
import { getClaimBadgeDisplay, getClaimBidAction, moveItem } from '@/app/dashboard/my-team/waivers/WaiversTab.helpers'
import { minBidFor } from '@/lib/leagueRules'

type ExpectedDisplay = { label: string; variant: 'neutral' | 'success' | 'danger-soft' }

const expectedDisplays: Record<WaiverClaimBadge, ExpectedDisplay> = {
    'only-claim': { label: 'Only Claim', variant: 'neutral' },
    'leading': { label: 'Leading', variant: 'success' },
    'losing': { label: 'Losing', variant: 'danger-soft' },
    'losing-to-bid': { label: 'Outbid', variant: 'danger-soft' },
}

const expectedEntries = Object.entries(expectedDisplays) as [WaiverClaimBadge, ExpectedDisplay][]

describe('getClaimBadgeDisplay', () => {
    it.each(expectedEntries)(
        'shows the %s badge with its label and variant',
        (badge, expected) => {
            const display = getClaimBadgeDisplay(badge)
            expect(display.label).toBe(expected.label)
            expect(display.variant).toBe(expected.variant)
        },
    )

    it('explains the outbid badge with a tooltip', () => {
        expect(getClaimBadgeDisplay('losing-to-bid').tooltip).toBe(
            'A transfer fund bid on this player will process before this waiver claims',
        )
    })

    it('gives the other badges no tooltip', () => {
        const badgesWithoutTooltip: WaiverClaimBadge[] = ['only-claim', 'leading', 'losing']
        for (const badge of badgesWithoutTooltip) {
            expect(getClaimBadgeDisplay(badge).tooltip).toBeUndefined()
        }
    })
})

describe('moveItem', () => {
    const claims = ['first', 'second', 'third']

    it('moves an item up one place', () => {
        expect(moveItem(claims, 1, -1)).toEqual(['second', 'first', 'third'])
    })

    it('moves an item down one place', () => {
        expect(moveItem(claims, 1, 1)).toEqual(['first', 'third', 'second'])
    })

    it.each([
        ['the first item up', 0, -1],
        ['the last item down', 2, 1],
    ] as const)('returns the same list when moving %s', (_name, index, direction) => {
        expect(moveItem(claims, index, direction)).toBe(claims)
    })

    it('does not change the list it was given', () => {
        moveItem(claims, 0, 1)
        expect(claims).toEqual(['first', 'second', 'third'])
    })
})

function contestedClaim(overrides: Partial<Parameters<typeof getClaimBidAction>[0]> = {}) {
    return {
        badge: 'losing' as const,
        hasForeignBid: false,
        currentHighBid: null,
        myBidAmount: null,
        ...overrides,
    }
}

describe('getClaimBidAction', () => {
    const plentyOfFunds = 50_000_000

    it.each(['only-claim', 'leading'] as const)('offers nothing for a %s claim with no bid from another team', badge => {
        expect(getClaimBidAction(contestedClaim({ badge }), plentyOfFunds)).toEqual({ kind: 'none' })
    })

    it.each(['losing', 'losing-to-bid'] as const)('offers a bid on a %s claim', badge => {
        expect(getClaimBidAction(contestedClaim({ badge }), plentyOfFunds).kind).toBe('bid')
    })

    it('shows my bid when I have already placed one', () => {
        const claim = contestedClaim({ myBidAmount: 3_000_000, currentHighBid: 3_000_000 })
        expect(getClaimBidAction(claim, 0)).toEqual({ kind: 'my-bid', amount: 3_000_000 })
    })

    it('says Counter Bid when another team has bid', () => {
        const claim = contestedClaim({ badge: 'losing-to-bid', hasForeignBid: true, currentHighBid: 3_000_000 })
        expect(getClaimBidAction(claim, plentyOfFunds)).toEqual({ kind: 'bid', label: 'Counter Bid' })
    })

    it('says a Submit Bid when nobody has bid', () => {
        expect(getClaimBidAction(contestedClaim(), plentyOfFunds)).toEqual({ kind: 'bid', label: 'Submit Bid' })
    })

    it('offers a bid when the funds are exactly the minimum bid', () => {
        const claim = contestedClaim({ currentHighBid: 3_000_000 })
        expect(getClaimBidAction(claim, minBidFor(3_000_000)).kind).toBe('bid')
    })

    it('says there are no funds when they are one short of the minimum bid', () => {
        const claim = contestedClaim({ currentHighBid: 3_000_000 })
        expect(getClaimBidAction(claim, minBidFor(3_000_000) - 1)).toEqual({ kind: 'no-funds' })
    })
})
