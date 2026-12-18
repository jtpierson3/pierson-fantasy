import { MAX_RESERVES, MAX_SUBS } from '@/lib/leagueRules'

type SlotOrdered = { id: string; rosterSlot: string; slotOrder: number }

/**
 * Lowest unused position in 1... max. Used when a player is dropped into an empty
 * bench/reserve slot, so a gap left by a departed player gets refilled instead of
 * colliding with an existing position. If 1 ... max are all taken, returns max +1 so
 * server validation fails loudly instead of silently duplicating.
 */
export function nextOpenOrder(usedOrders: number[], max: number): number {
    const used = new Set(usedOrders)
    for (let n = 1; n <= max; n++) {
        if (!used.has(n)) return n
    }
    return max + 1
}

export function normalizeSlotOrder<T extends SlotOrdered>(
    players: T[],
    starterSlotCount: number
): T[] {
    const updated = [...players]

    const usedStarterSlots = new Set<number>()
    const startersNeedingSlot: T[] = []

    updated
        .filter(player => player.rosterSlot === 'STARTER')
        .forEach(player => {
            const hasValidFreeSlot =
                player.slotOrder >= 0 &&
                player.slotOrder < starterSlotCount &&
                !usedStarterSlots.has(player.slotOrder)
            if (hasValidFreeSlot) {
                usedStarterSlots.add(player.slotOrder)
            } else {
                startersNeedingSlot.push(player)
            }
        })
    
    let nextOpenSlot = 0
    startersNeedingSlot.forEach(player => {
        while (usedStarterSlots.has(nextOpenSlot) && nextOpenSlot < starterSlotCount) nextOpenSlot++
        const index = updated.findIndex(candidate => candidate.id === player.id)
        updated[index] = { ...updated[index], slotOrder: nextOpenSlot }
        usedStarterSlots.add(nextOpenSlot)
    })

    assignOneBasedOrders(updated, 'SUB', MAX_SUBS)
    assignOneBasedOrders(updated, 'RESERVE', MAX_RESERVES)

    return updated
}

function assignOneBasedOrders<T extends SlotOrdered>(
    updated: T[],
    rosterSlot: string,
    maxOrder: number
): void {
    const usedOrders = new Set<number>()
    const needingOrder: T[] = []

    updated
        .filter(player => player.rosterSlot === rosterSlot)
        .forEach(player => {
            const hasValidFreeOrder =
                player.slotOrder >= 1 &&
                player.slotOrder <= maxOrder &&
                !usedOrders.has(player.slotOrder)
            if (hasValidFreeOrder) {
                usedOrders.add(player.slotOrder)
            } else {
                needingOrder.push(player)
            }
        })

    let nextOrder = 1
    needingOrder.forEach(player => {
        while (usedOrders.has(nextOrder)) nextOrder++
        const index = updated.findIndex(candidate => candidate.id === player.id)
        updated[index] = { ...updated[index], slotOrder: nextOrder }
        usedOrders.add(nextOrder)
    })
}
