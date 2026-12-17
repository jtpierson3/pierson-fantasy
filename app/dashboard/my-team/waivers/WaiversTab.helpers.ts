import type { WaiverClaimBadge } from '@/lib/waiverClaimStatus'

type ClaimBadgeVariant = 'neutral' | 'success' | 'danger-soft'

type ClaimBadgeDisplay = {
    label: string
    variant: ClaimBadgeVariant
    tooltip?: string
}

export function getClaimBadgeDisplay(badge: WaiverClaimBadge): ClaimBadgeDisplay {
    switch(badge) {
        case 'only-claim':
            return { label: 'Only Claim', variant: 'neutral' }
        case 'leading':
            return { label: 'Leading', variant: 'success' }
        case 'losing':
            return { label: 'Losing', variant: 'danger-soft' }
        case 'losing-to-bid':
            return {
                label: 'Outbid',
                variant: 'danger-soft',
                tooltip: 'A transfer fund bid on this player will process before this waiver claims',
            }
    }
}
