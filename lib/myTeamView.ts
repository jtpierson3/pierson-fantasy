import type { ActiveSidelinedInfo } from '@/lib/playerSidelined'

export type SidelinedLookup = Record<
    number,
    { category: string; typeName: string; endDate: string | null }
>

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
