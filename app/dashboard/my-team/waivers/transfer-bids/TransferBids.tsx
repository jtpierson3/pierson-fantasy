import { useState } from 'react'
import TransferBidModal from '@/app/components/TransferBidModal'
import { Avatar } from '@/app/components/ui/Avatar'
import { Badge } from '@/app/components/ui/Badge'
import { Button } from '@/app/components/ui/Button'
import { Card } from '@/app/components/ui/Card'
import type { FantasyTeamWithPlayers } from '@/app/dashboard/my-team/types'
import type { BidStatus } from '@/lib/myTeamView'
import styles from '@/app/dashboard/my-team/waivers/Waivers.module.css'

type Props = {
    team: FantasyTeamWithPlayers
    bids: BidStatus[]
    availableFunds: number
}

export default function TransferBids({ team, bids, availableFunds }: Props) {
    const [raisingBid, setRaisingBid] = useState<BidStatus | null>(null)

    return (
        <div>
            <div className={styles.sectionHeader}>
                <h2 className="item-title">Transfer Fund Bids</h2>
                <span className="item-detail">${availableFunds} available</span>
            </div>

            {bids.length === 0 ? (
                <p className="muted-text">You have no active bids.</p>
            ) : (
                <div className="stacked-list">
                    {bids.map(bid => (
                        <Card
                            key={bid.id}
                            tone={bid.isWinning ? 'default' : 'danger'}
                            className="split-row"
                        >
                            <div className="inline-row">
                                <Avatar src={bid.playerImage} alt={bid.playerName} />
                                <div>
                                    <p className="item-title">{bid.playerName}</p>
                                    <p className="item-detail">
                                        Your bid: ${bid.myAmount}
                                        {!bid.isWinning && (
                                            <> - {bid.currentHighBidderName} leads at ${bid.currentHighAmount}</>
                                        )}
                                    </p>
                                </div>
                            </div>
                            <div className="inline-row">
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
