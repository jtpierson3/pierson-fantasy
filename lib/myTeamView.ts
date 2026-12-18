import type { ActiveSidelinedInfo } from '@/lib/playerSidelined'
import { summarizePlayerCompetition, type LeagueBid } from '@/lib/waiverContext';

export type SidelinedLookup = Record<
    number,
    { category: string; typeName: string; endDate: string | null }
>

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

type PendingBid = {
    id: string
    playerId: number
    amount: number
    player: { display_name: string; image_path: string | null }
}

export function computeAvailableFunds(
    fundsBalance: number,
    pendingBids: { amount: number }[]
): number {
    const lockedFunds = pendingBids.reduce((total, bid) => total + bid.amount, 0)
    return fundsBalance - lockedFunds
}

export function buildSidelinedLookup(
    sidelinedMap: Map<number, ActiveSidelinedInfo>
): SidelinedLookup {
    const lookup: SidelinedLookup = {}
    for (const [playerId, info] of sidelinedMap.entries()) {
        lookup[playerId] = {
            category: info.category,
            typeName: info.typeName,
            endDate: info.endDate?.toISOString() ?? null,
        }
    }
    return lookup
}

export function buildBidStatuses(args: {
    myTeam: { id: string; name: string }
    bids: PendingBid[]
    leagueBids: LeagueBid[]
}): BidStatus[] {
    const { myTeam, bids, leagueBids } = args

    return bids.map(bid => {
        const competition = summarizePlayerCompetition({
            myTeamId: myTeam.id,
            playerId: bid.playerId,
            leagueClaims: [],
            leagueBids,
        })

        return {
            id: bid.id,
            playerId: bid.playerId,
            playerName: bid.player.display_name,
            playerImage: bid.player.image_path,
            myAmount: bid.amount,
            currentHighAmount: competition.highBid?.amount ?? bid.amount,
            currentHighBidderName: competition.highBid?.fantasyTeamName ?? myTeam.name,
            isWinning: competition.highBid?.fantasyTeamId === myTeam.id,
        }
    })
}
