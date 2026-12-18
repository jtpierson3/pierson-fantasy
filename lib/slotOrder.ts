import { MAX_SUBS } from '@/lib/leagueRules'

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

    const usedSubOrders = new Set<number>()
    const subsNeedingOrder: T[] = []

    updated
        .filter(player => player.rosterSlot === 'SUB')
        .forEach(player => {
            const hasValidFreeOrder =
                player.slotOrder >= 1 &&
                player.slotOrder <= MAX_SUBS &&
                !usedSubOrders.has(player.slotOrder)
            if (hasValidFreeOrder) {
                usedSubOrders.add(player.slotOrder)
            } else {
                subsNeedingOrder.push(player)
            }
        })

    let nextSubOrder = 1
    subsNeedingOrder.forEach(player => {
        while (usedSubOrders.has(nextSubOrder)) nextSubOrder++
        const index = updated.findIndex(candidate => candidate.id === player.id)
        updated[index] = { ...updated[index], slotOrder: nextSubOrder }
        usedSubOrders.add(nextSubOrder)
    })

    return updated
}
