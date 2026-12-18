import { getFormationRows, type Formation } from '@/lib/formations'
import { MAX_RESERVES, MAX_SUBS } from '@/lib/leagueRules'
import { nextOpenOrder } from './slotOrder'

type DroppablePlayer = { id: string; rosterSlot: string; slotOrder: number }

// Slot ids look like "pitch-DEF-0", "sub-0", "reserve-0", "ir-0". A pitch slot's order is its
// index when the formation's rows are laid end to end, which is how the pitch is drawn.
function getPitchSlotIndex(formation: Formation, slotId: string): number {
    const pitchSlotIds = getFormationRows(formation).flatMap(row =>
        row.slots.map((_, index) => `pitch-${row.label}-${index}`)
    )
    return pitchSlotIds.indexOf(slotId)
}

export function applyLineupDrop<T extends DroppablePlayer>(args: {
    players: T[]
    activePlayerId: string
    overId: string
    formation: Formation
}): T[] {
    const { players, activePlayerId, overId, formation } = args

    const activeIndex = players.findIndex(player => player.id === activePlayerId)
    if (activeIndex === -1) return players

    function moveActivePlayer(rosterSlot: string, slotOrder: number): T[] {
        return players.map((player, index) =>
            index === activeIndex
                ? { ...player, rosterSlot: rosterSlot as T['rosterSlot'], slotOrder }
                : player
        )
    }

    function otherOrders(rosterSlot: string): number[] {
        return players
            .filter(player => player.rosterSlot === rosterSlot && player.id !== activePlayerId)
            .map(player => player.slotOrder)
    }

    if (overId.startsWith('pitch-')) {
        return moveActivePlayer('STARTER', getPitchSlotIndex(formation, overId))
    }
    if (overId.startsWith('sub-')) {
        return moveActivePlayer('SUB', nextOpenOrder(otherOrders('SUB'), MAX_SUBS))
    }
    if (overId.startsWith('reserve-')) {
        return moveActivePlayer('RESERVE', nextOpenOrder(otherOrders('RESERVE'), MAX_RESERVES))
    }
    if (overId.startsWith('ir-')) {
        return moveActivePlayer('IR', 0)
    }

    return players
}
