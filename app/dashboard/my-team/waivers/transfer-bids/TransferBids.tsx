import { useState } from 'react'
import Image from 'next/image'
import TransferBidModal from '@/app/components/TransferBidModal'
import { Badge } from '@/app/components/ui/Badge'
import { Button } from '@/app/components/ui/Button'
import { Card } from '@/app/components/ui/Card'
import type { FantasyTeamWithPlayers } from '@/app/dashboard/my-team/types'
import type { BidStatus } from '@/lib/myTeamView'

type Props = {
    team: FantasyTeamWithPlayers
    bids: BidStatus[]
    availableFunds: number
}

export default function TransferBids({ team, bids, availableFunds }: Props) {
    const [raisingBid, setRaisingBid] = useState<BidStatus | null>(null)

    return (
        <div>
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-medium text-content">Transfer Fund Bids</h2>
                <span className="text-xs text-content-muted">${availableFunds} available</span>
            </div>

            {bids.length === 0 ? (
                <p className="text-sm text-content-muted">You have no active bids.</p>
            ) : (
                <div className="flex flex-col gap-2">
                    {bids.map(bid => (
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
