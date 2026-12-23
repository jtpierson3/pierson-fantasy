import { useState } from 'react'
import TransferBidModal from '@/app/components/TransferBidModal'
import { Button } from '@/app/components/ui/Button'
import type { FantasyTeamWithPlayers } from '@/app/dashboard/my-team/types'
import { moveItem } from '@/app/dashboard/my-team/waivers/WaiversTab.helpers'
import PendingClaimCard from '@/app/dashboard/my-team/waivers/pending-claim-card/PendingClaimCard'
import { useAction } from '@/app/hooks/useAction'
import { postJson } from '@/lib/clientApi'
import type { ClaimStatus } from '@/lib/myTeamView'

type Props = {
    team: FantasyTeamWithPlayers
    initialClaims: ClaimStatus[]
    availableFunds: number
}

export default function PendingClaims({ team, initialClaims, availableFunds }: Props) {
    const reorder = useAction()
    const cancel = useAction()
    const [orderedClaims, setOrderedClaims] = useState(initialClaims)
    const [orderDirty, setOrderDirty] = useState(false)
    const [cancellingId, setCancellingId] = useState<string | null>(null)
    const [biddingClaim, setBiddingClaim] = useState<ClaimStatus | null>(null)

    const moveClaim = (index: number, direction: -1 | 1) => {
        setOrderedClaims(previous => moveItem(previous, index, direction))
        setOrderDirty(true)
    }

    const saveOrder = () =>
        reorder.run(
            () => postJson('/api/waivers/reorder', {
                fantasyTeamId: team.id,
                orderedClaimIds: orderedClaims.map(claim => claim.id),
            }),
            { onSuccess: () => setOrderDirty(false) }
        )

    const cancelClaim = async (claimId: string) => {
        setCancellingId(claimId)
        await cancel.run(() => postJson('/api/waivers/cancel', { claimId }))
        setCancellingId(null)
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-medium text-content mb-2">Your Pending Claims</h2>
                {(reorder.error || cancel.error) && (
                    <p role="alert" className="text-xs text-danger mb-2">{reorder.error ?? cancel.error}</p>
                )}
                {orderDirty && (
                    <Button size="sm" onClick={saveOrder} disabled={reorder.pending}>
                        {reorder.pending ? 'Saving...' : 'Save Order'}
                    </Button>
                )}
            </div>

            {orderedClaims.length === 0 ? (
                <p className="text-sm text-content-muted">You have no pending claims.</p>
            ) : (
                <div className="flex flex-col gap-2">
                    {orderedClaims.length > 1 && (
                        <p className="text-xs text-content-muted mb-1">
                            Rank your claims: Higher ranked claims process first
                        </p>
                    )}
                    {orderedClaims.map((claim, index) => (
                        <PendingClaimCard
                            key={claim.id}
                            claim={claim}
                            index={index}
                            claimCount={orderedClaims.length}
                            availableFunds={availableFunds}
                            cancelling={cancellingId === claim.id}
                            onMove={moveClaim}
                            onCancel={cancelClaim}
                            onBid={setBiddingClaim}
                        />
                    ))}
                </div>
            )}

            {biddingClaim && (
                <TransferBidModal
                    playerId={biddingClaim.player.id}
                    playerName={biddingClaim.player.display_name}
                    fantasyTeamId={team.id}
                    rosterPlayers={team.players}
                    availableFunds={availableFunds}
                    currentHighBid={biddingClaim.currentHighBid}
                    existingBidAmount={biddingClaim.myBidAmount}
                    onClose={() => setBiddingClaim(null)}
                />
            )}
        </div>
    )
}
