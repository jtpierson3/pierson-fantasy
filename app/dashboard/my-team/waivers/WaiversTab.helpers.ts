import type { WaiverClaimBadge } from '@/lib/waiverClaimStatus'
import { minBidFor } from '@/lib/leagueRules'
import type { ClaimStatus } from '@/lib/myTeamView'

type ClaimBadgeVariant = 'neutral' | 'success' | 'danger-soft'

type ClaimBadgeDisplay = {
    label: string
    variant: ClaimBadgeVariant
    tooltip?: string
}

type ClaimBidAction =
    | { kind: 'none' }
    | { kind: 'my-bid'; amount: number }
    | { kind: 'no-funds' }
    | { kind: 'bid'; label: 'Counter Bid' | 'Submit Bid' }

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

export function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= items.length) return items

    const reordered = [...items]
    ;[reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]]
    return reordered
}

export function getClaimBidAction(
    claim: Pick<ClaimStatus, 'badge' | 'hasForeignBid' | 'currentHighBid' | 'myBidAmount'>,
    availableFunds: number
): ClaimBidAction {
    const contested = claim.badge === 'losing' || claim.badge === 'losing-to-bid'
    if (!contested && !claim.hasForeignBid) return { kind: 'none' }
    if (claim.myBidAmount !== null) return { kind: 'my-bid', amount: claim.myBidAmount }
    if (availableFunds < minBidFor(claim.currentHighBid)) return { kind: 'no-funds' }
    return { kind: 'bid', label: claim.hasForeignBid ? 'Counter Bid' : 'Submit Bid' }
}
