import type { WaiverClaimBadge } from '@/lib/waiverClaimStatus'
import { getClaimBadgeDisplay } from './WaiversTab.helpers'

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
