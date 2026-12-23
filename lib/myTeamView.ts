import type { ActiveSidelinedInfo } from '@/lib/playerSidelined'
import { summarizePlayerCompetition, type LeagueBid, type LeagueClaim } from '@/lib/waiverContext'
import { getWaiverClaimBadge, type WaiverClaimBadge } from '@/lib/waiverClaimStatus';
import { COMPETITION_TO_FIXTURE_KEY, type GameweekForLockTime } from '@/lib/gameweekSelection';
import { mergeLineupWithSnapshot, type SnapshotPlayer } from '@/lib/lineupSnapshot';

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

type PendingClaim = {
    id: string
    rank: number
    status: string
    submittedAt: Date
    playerToAdd: { id: number; display_name: string; image_path: string | null }
    playerToDrop: { display_name: string } | null
}

export type FixtureQueryWindow = {
    fixtureKeys: string[]
    rangeStart: Date
    rangeEnd: Date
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

export function buildClaimStatuses(args: {
    myTeamId: string
    claims: PendingClaim[]
    leagueClaims: LeagueClaim[]
    leagueBids: LeagueBid[]
    waiverOrder: Map<string, number>
}): ClaimStatus[] {
    const { myTeamId, claims, leagueClaims, leagueBids, waiverOrder } = args
    const lastInLine = Number.MAX_SAFE_INTEGER
    const myWaiverPriority = waiverOrder.get(myTeamId) ?? lastInLine

    return claims.map(claim => {
        const competition = summarizePlayerCompetition({
            myTeamId,
            playerId: claim.playerToAdd.id,
            leagueClaims,
            leagueBids,
        })

        const badge = getWaiverClaimBadge({
            myWaiverPriority,
            competingClaimPriorities: competition.competingClaimTeamIds.map(
                teamId => waiverOrder.get(teamId) ?? lastInLine
            ),
            hasForeignBid: competition.hasForeignBid,
            projectedBidWinnerIsMe: competition.projectedBidWinnerIsMe,
        })

        return {
            id: claim.id,
            rank: claim.rank,
            status: claim.status,
            submittedAt: claim.submittedAt.toISOString(),
            player: {
                id: claim.playerToAdd.id,
                display_name: claim.playerToAdd.display_name,
                image_path: claim.playerToAdd.image_path,
            },
            playerToDrop: claim.playerToDrop
                ? { display_name: claim.playerToDrop.display_name }
                : null,
            badge,
            currentHighBid: competition.highBid?.amount ?? null,
            currentHighBidderName: competition.highBid?.fantasyTeamName ?? null,
            myBidAmount: competition.myBid?.amount ?? null,
            hasForeignBid: competition.hasForeignBid,
        }
    })
}

export function getFixtureQueryWindow(
    gameweeks: Pick<GameweekForLockTime, 'competition' | 'startDate' | 'endDate'>[]
): FixtureQueryWindow | null {
    if (gameweeks.length === 0) return null

    const fixtureKeys = [...new Set(gameweeks.map(gameweek => COMPETITION_TO_FIXTURE_KEY[gameweek.competition]))]
    const rangeStart = new Date(Math.min(...gameweeks.map(gameweek => gameweek.startDate.getTime())))
    const rangeEnd = new Date(Math.max(...gameweeks.map(gameweek => gameweek.endDate.getTime())))

    return { fixtureKeys, rangeStart, rangeEnd }
}

export function applySnapshotToRoster<
    Player extends { id: string; playerId: number; rosterSlot: string; slotOrder: number },
    Team extends { formation: string; players: Player[] },
>(
    team: Team,
    lastSnapshot: { formation: string; players: SnapshotPlayer[] } | null
): Team {
    const mergedById = new Map(
        mergeLineupWithSnapshot(team.players, lastSnapshot?.players ?? null).map(merged => [merged.id, merged])
    )

    return {
        ...team,
        formation: lastSnapshot?.formation ?? team.formation,
        players: team.players.map(player => {
            const merged = mergedById.get(player.id)!
            return {
                ...player,
                rosterSlot: merged.rosterSlot as Player['rosterSlot'],
                slotOrder: merged.slotOrder,
            }
        }),
    }
}
