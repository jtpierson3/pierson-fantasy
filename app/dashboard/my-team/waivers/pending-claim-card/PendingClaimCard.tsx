import Image from 'next/image'
import { Badge } from '@/app/components/ui/Badge'
import { Button } from '@/app/components/ui/Button'
import { Card } from '@/app/components/ui/Card'
import { getClaimBadgeDisplay, getClaimBidAction } from '@/app/dashboard/my-team/waivers/WaiversTab.helpers'
import type { ClaimStatus } from '@/lib/myTeamView'

type Props = {
    claim: ClaimStatus
    index: number
    claimCount: number
    availableFunds: number
    cancelling: boolean
    onMove: (index: number, direction: -1 | 1) => void
    onCancel: (claimId: string) => void
    onBid: (claim: ClaimStatus) => void
}

export default function PendingClaimCard({
    claim,
    index,
    claimCount,
    availableFunds,
    cancelling,
    onMove,
    onCancel,
    onBid,
}: Props) {
    const badge = getClaimBadgeDisplay(claim.badge)
    const bidAction = getClaimBidAction(claim, availableFunds)

    function renderBidAction() {
        switch (bidAction.kind) {
            case 'none':
                return null
            case 'my-bid':
                return <Badge variant="info">Bid ${bidAction.amount}</Badge>
            case 'no-funds':
                return <Badge variant="neutral">No Funds to Bid</Badge>
            case 'bid':
                return <Button size="sm" onClick={() => onBid(claim)}>{bidAction.label}</Button>
        }
    }

    return (
        <Card className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                {claimCount > 1 && (
                    <div className="flex flex-col gap-0.5">
                        <button
                            onClick={() => onMove(index, -1)}
                            disabled={index === 0}
                            aria-label="Move claim up"
                            className="text-content-muted hover:text-content disabled:opacity-20 disabled:cursor-not-allowed"
                        >
                            ▲
                        </button>
                        <button
                            onClick={() => onMove(index, 1)}
                            disabled={index === claimCount - 1}
                            aria-label="Move claim down"
                            className="text-content-muted hover:text-content disabled:opacity-20 disabled:cursor-not-allowed"
                        >
                            ▼
                        </button>
                    </div>
                )}
                <span className="text-xs font-medium text-content-muted w-4">{index + 1}</span>
                <div className="relative w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-surface-sunken">
                    {claim.player.image_path && (
                        <Image src={claim.player.image_path} alt={claim.player.display_name} fill className="object-contain" />
                    )}
                </div>
                <div>
                    <p className="text-sm font-medium text-content">{claim.player.display_name}</p>
                    {claim.playerToDrop && (
                        <p className="text-xs text-content-muted">Dropping: {claim.playerToDrop.display_name}</p>
                    )}
                </div>
            </div>
            <div className="text-right flex items-center gap-2">
                <Badge variant={badge.variant} title={badge.tooltip}>{badge.label}</Badge>
                {renderBidAction()}
                <Button variant="secondary" size="sm" onClick={() => onCancel(claim.id)} disabled={cancelling}>
                    {cancelling ? '...' : 'Cancel'}
                </Button>
            </div>
        </Card>
    )
}
