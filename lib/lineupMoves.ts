import { getFormationRows, type Formation } from '@/lib/formations'
import { MAX_RESERVES, MAX_SUBS } from '@/lib/leagueRules'
import { nextOpenOrder } from '@/lib/slotOrder'
import { isPremierLeagueEligible } from '@/lib/playerEligibility'

type DroppablePlayer = {
    id: string;
    rosterSlot: string
    slotOrder: number
    player: { id: number; team: { leagueId: number } | null }
}

// Slots a player who is not in the Premier League may never be moved into.
const SLOTS_RESTRICTED_TO_PREMIER_LEAGUE = ['STARTER', 'SUB', 'IR']
const TARGET_PREFIXES_RESTRICTED_TO_PREMIER_LEAGUE = ['pitch-', 'sub-', 'ir-']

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
    isSidelined: (playerId: number) => boolean
}): T[] {
    const { players, activePlayerId, overId, formation, isSidelined } = args

    const activeIndex = players.findIndex(player => player.id === activePlayerId)
    if (activeIndex === -1) return players

    if (activePlayerId === overId) return players

    const activePlayer = players[activeIndex]
    const activeIsEligible = isPremierLeagueEligible(activePlayer.player.team?.leagueId)
    const activeIsSidelined = isSidelined(activePlayer.player.id)

    const overPlayerIndex = players.findIndex(player => player.id === overId)
    if (overPlayerIndex !== -1) {
        const overPlayer = players[overPlayerIndex]
        if(!activeIsEligible && SLOTS_RESTRICTED_TO_PREMIER_LEAGUE.includes(overPlayer.rosterSlot)) {
            return players
        }
        if (overPlayer.rosterSlot === 'IR' && !activeIsSidelined) return players

        return players.map((player, index) => {
            if (index === activeIndex) {
                return { ...player, rosterSlot: overPlayer.rosterSlot, slotOrder: overPlayer.slotOrder }
            }
            if (index === overPlayerIndex) {
                return { ...player, rosterSlot: activePlayer.rosterSlot, slotOrder: activePlayer.slotOrder }
            }
            return player
        })
    }

    const targetRestrictedZone = TARGET_PREFIXES_RESTRICTED_TO_PREMIER_LEAGUE.some(prefix => overId.startsWith(prefix))
    if (!activeIsEligible && targetRestrictedZone) return players
    if (overId.startsWith('ir-') && !activeIsSidelined) return players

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
        const slotIndex = getPitchSlotIndex(formation, overId)
        return slotIndex === -1 ? players : moveActivePlayer('STARTER', slotIndex)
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
