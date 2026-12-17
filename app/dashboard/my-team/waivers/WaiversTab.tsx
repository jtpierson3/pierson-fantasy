'use client'

import { useState, useEffect } from 'react'
import { useAction } from '@/app/hooks/useAction'
import { postJson } from '@/lib/clientApi'
import Image from 'next/image'
import type { FantasyTeamWithPlayers } from '@/app/dashboard/my-team/types'
import { getClaimBadgeDisplay } from '@/app/dashboard/my-team/waivers/WaiversTab.helpers'
import { Badge } from '@/app/components/ui/Badge'
import { Button } from '@/app/components/ui/Button'
import { Card } from '@/app/components/ui/Card'
import { TextInput } from '@/app/components/ui/TextInput'
import ClaimModal from '@/app/components/ClaimModal'
import FuturePlayerSearch from '@/app/components/future-player-search/FuturePlayerSearch'
import TransferBidModal from '@/app/components/TransferBidModal'
import type { WaiverClaimBadge } from '@/lib/waiverClaimStatus'
import { minBidFor } from '@/lib/leagueRules'


type SearchPlayer = {
  id: number
  display_name: string
  image_path: string | null
  team: { name: string } | null
}

export type BidStatus = {
  id: string
  playerId: number
  playerName: string
  playerImage: string | null
  myAmount: number
  currentHighAmount: number
  currentHighBidderName: string
  isWinning: boolean
}

export type ClaimStatus = {
  id: string
  rank: number
  status: string
  submittedAt: string
  player: { id: number; display_name: string; image_path: string | null }
  playerToDrop: { display_name: string } | null
  badge: WaiverClaimBadge
  currentHighBid: number | null
  currentHighBidderName: string | null
  myBidAmount: number | null
  hasForeignBid: boolean
}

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
  const [search, setSearch] = useState('')
  const [results, setResults] = useState<SearchPlayer[]>([])
  const [searching, setSearching] = useState(false)
  const [claimingPlayer, setClaimingPlayer] = useState<SearchPlayer | null>(null)

  const [orderedClaims, setOrderedClaims] = useState(initialClaims)
  const [orderDirty, setOrderDirty] = useState(false)

  const [raisingBid, setRaisingBid] = useState<BidStatus | null>(null)
  const [biddingClaim, setBiddingClaim] = useState<ClaimStatus | null>(null)

  useEffect(() => {
      const timeout = setTimeout(async () => {
        if (search.length < 2) {
          setResults([])
            return
        }
        setSearching(true)
          try {
            const res = await fetch(`/api/waivers/search-players?q=${encodeURIComponent(search)}&fantasyLeagueId=${team.fantasyLeagueId}`)
            const data = await res.json()
            setResults(data.players ?? [])
          } catch {
            // handle error
          } finally {
            setSearching(false)
          }
      }, 300)
      return () => clearTimeout(timeout)
  }, [search, team.fantasyLeagueId])

  const moveClaim = (index: number, direction: -1 | 1) => {
    setOrderedClaims(prev => {
      const updated = [...prev]
      const targetIndex = index + direction
      if (targetIndex < 0 || targetIndex >= updated.length) return prev
      ;[updated[index], updated[targetIndex]] = [updated[targetIndex], updated[index]]
      return updated
    })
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
      {/* Search */}
      <div>
        <h2 className="text-sm font-medium text-content mb-2">Submit a Claim</h2>
        <TextInput
          aria-label="Search for a player"
          placeholder="Search for a player..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full"
        />

        {searching && (
          <p className="text-xs text-content-muted mt-2">Searching...</p>
        )}

        {results.length > 0 && (
          <Card padding="none" className="mt-2 overflow-hidden">
            {results.map(player => (
              <div
                key={player.id}
                className="flex items-center justify-between px-3 py-2 border-b border-line last:border-0 hover:bg-surface-sunken"
              >
                <div className="flex items-center gap-2">
                  <div className="relative w-7 h-7 rounded-full overflow-hidden flex-shrink-0 bg-surface-sunken">
                    {player.image_path && (
                      <Image src={player.image_path} alt={player.display_name} fill className="object-contain" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-content">{player.display_name}</p>
                    <p className="text-xs text-content-muted">{player.team?.name ?? '—'}</p>
                  </div>
                </div>
                <Button size="sm" onClick={() => setClaimingPlayer(player)}>Claim</Button>
              </div>
            ))}
          </Card>
        )}

        {search.length >= 2 && !searching && results.length === 0 && (
          <div className="mt-3">
            <FuturePlayerSearch 
              onSelect={(player) => {
                setClaimingPlayer(player)
              }}
            />
          </div>
        )}
      </div>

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
                      const contested = claim.badge === 'losing' || claim.badge === 'losing-to-bid'
                      const canAfford = availableFunds >= minBidFor(claim.currentHighBid)
                      if (!contested && !claim.hasForeignBid) return null
                      if (claim.myBidAmount !== null) {
                        return <Badge variant="info">Bid ${claim.myBidAmount}</Badge>
                      }
                      if (!canAfford) {
                        return <Badge variant="neutral">No Funds to Bid</Badge>
                      }
                      return (
                        <Button size="sm" onClick={() => setBiddingClaim(claim)}>
                          {claim.hasForeignBid ? 'Counter Bid' : 'Submit Bid'}
                        </Button>
                      )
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

    {claimingPlayer && (
      <ClaimModal
        playerId={claimingPlayer.id}
        playerName={claimingPlayer.display_name}
        fantasyTeamId={team.id}
        rosterPlayers={team.players}
        onClose={() => {
          setClaimingPlayer(null)
          setSearch('')
          setResults([])
        }}
      />
      )}
    </div>
  )
}