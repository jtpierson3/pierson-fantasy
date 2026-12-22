'use client'

import { useState, useEffect } from 'react'
import { useAction } from '@/app/hooks/useAction'
import { postJson } from '@/lib/clientApi'
import Image from 'next/image'
import type { FantasyTeamWithPlayers } from '@/app/dashboard/my-team/types'
import {
  getClaimBadgeDisplay,
  getClaimBidAction,
  moveItem
} from '@/app/dashboard/my-team/waivers/WaiversTab.helpers'
import { Badge } from '@/app/components/ui/Badge'
import { Button } from '@/app/components/ui/Button'
import { Card } from '@/app/components/ui/Card'
import TransferBidModal from '@/app/components/TransferBidModal'
import type { BidStatus, ClaimStatus } from '@/lib/myTeamView'
import ClaimSearch from '@/app/dashboard/my-team/waivers/claim-search/ClaimSearch'

type Props = {
  team: FantasyTeamWithPlayers
  initialClaims: ClaimStatus[]
  initialBids: BidStatus[]
  availableFunds: number
}

export default function WaiversTab({ team, initialClaims, initialBids, availableFunds }: Props) {
  return (
    <WaiversTabInner 
      key={initialClaims.map(c => c.id).join(',')}
      team={team}
      initialClaims={initialClaims}
      initialBids = {initialBids}
      availableFunds={availableFunds}
    />
  )
}

function WaiversTabInner({ team, initialClaims, initialBids, availableFunds }: Props) {
  const reorder = useAction()
  const cancel = useAction()

  const [orderedClaims, setOrderedClaims] = useState(initialClaims)
  const [orderDirty, setOrderDirty] = useState(false)

  const [raisingBid, setRaisingBid] = useState<BidStatus | null>(null)
  const [biddingClaim, setBiddingClaim] = useState<ClaimStatus | null>(null)

  const moveClaim = (index: number, direction: -1 | 1) => {
    setOrderedClaims(previous => moveItem(previous, index, direction))
    setOrderDirty(true)
  }

  const saveOrder = () =>
    reorder.run(
      () => postJson('/api/waivers/reorder', {
        fantasyTeamId: team.id,
        orderedClaimIds: orderedClaims.map(c => c.id),
      }),
      { onSuccess: () => setOrderDirty(false) }
    )

  const [cancellingId, setCancellingId] = useState<string | null>(null)

  const cancelClaim = async (claimId: string) => {
    setCancellingId(claimId)
    await cancel.run(() => postJson('/api/waivers/cancel', { claimId }))
    setCancellingId(null)
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <ClaimSearch team={team} />

      {/* Pending claims - reorderable by rank */}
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
            <p className="text-sm text-content-muted">You have no pending claims</p>
        ) : (
            <div className="flex flex-col gap-2">
              {orderedClaims.length > 1 && (
                <p className="text-xs text-content-muted mb-1">
                  Rank your claims: Higher ranked claims process first
                </p>
              )}
              {orderedClaims.map((claim, index) => (
                <Card key={claim.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {orderedClaims.length > 1 && (
                      <div className="flex flex-col gap-0.5">
                        <button
                          onClick={() => moveClaim(index, -1)}
                          disabled={index === 0}
                          aria-label="Move claim up"
                          className="text-content-muted hover:text-content disabled:opacity-20 disabled:cursor-not-allowed"
                        >
                          ▲
                        </button>
                        <button
                          onClick={() => moveClaim(index,1)}
                          disabled={index === orderedClaims.length - 1}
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
                          <p className="text-xs text-content-muted">
                            Dropping: {claim.playerToDrop.display_name}
                          </p>
                        )}
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-2">
                    {(() => {
                      const badgeDisplay = getClaimBadgeDisplay(claim.badge)
                      return (
                        <Badge variant={badgeDisplay.variant} title={badgeDisplay.tooltip}>
                          {badgeDisplay.label}
                        </Badge>
                      )
                    })()}
                    {(() => {
                      const action = getClaimBidAction(claim, availableFunds)
                      switch (action.kind) {
                        case 'none':
                          return null
                        case 'my-bid':
                          return <Badge variant="info">Bid ${action.amount}</Badge>
                        case 'no-funds':
                          return <Badge variant="neutral">No Funds to Bid</Badge>
                        case 'bid':
                          return<Button size="sm" onClick={() => setBiddingClaim(claim)}>{action.label}</Button>
                      }
                    })()}
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => cancelClaim(claim.id)}
                      disabled={cancellingId === claim.id}
                    >
                      {cancellingId === claim.id ? '...' : 'Cancel'}
                    </Button>
                  </div>
                </Card>
              ))}
          </div>
      )}

      {/* Transfer Fund Bids */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-medium text-content">Transfer Funds Bids</h2>
          <span className="text-xs text-content-muted">${availableFunds} available</span>
        </div>

        {initialBids.length === 0 ? (
          <p className="text-sm text-content-muted">You have no active bids.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {initialBids.map(bid => (
              <Card
                key={bid.id}
                tone={bid.isWinning ? 'default' : 'danger'}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <div className="relative w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-surface-sunken">
                    {bid.playerImage && (
                      <Image src={bid.playerImage} alt={bid.playerName} fill className="object-contain" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-content">{bid.playerName}</p>
                    <p className="text-xs text-content-muted">
                      Your bid: ${bid.myAmount}
                      {!bid.isWinning && (
                        <> - {bid.currentHighBidderName} leads at ${bid.currentHighAmount}</>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {bid.isWinning ? (
                    <Badge variant="success">Winning</Badge>
                  ) : (
                    <Button size="sm" onClick={() => setRaisingBid(bid)}>Raise</Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}

      </div>
    </div>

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

    {raisingBid && (
      <TransferBidModal 
        playerId={raisingBid.playerId}
        playerName={raisingBid.playerName}
        fantasyTeamId={team.id}
        rosterPlayers={team.players}
        availableFunds={availableFunds + raisingBid.myAmount}
        currentHighBid={raisingBid.currentHighAmount}
        existingBidAmount={raisingBid.myAmount}
        onClose={() => setRaisingBid(null)}
      />
    )}
    </div>
  )
}