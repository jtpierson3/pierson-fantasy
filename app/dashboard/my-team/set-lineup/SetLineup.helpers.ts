import { isPremierLeagueEligible } from '@/lib/playerEligibility'
import { canFillSlot, getPositionType, type FormationSlot } from '@/lib/formations'
import type { SlotAssignable } from '@/lib/lineupAssignment'

// Slot ID format:
// pitch: "pitch-GK-0", "pitch-DEF-0", "pitch-MID-2", etc.
// subs: "sub-0" through "sub-4"
// reserve: "reserve-0" through "reserve-6"
// ir: "ir-0" through "ir-3"
export function slotLabel(slotId: string): string {
    if (slotId.startsWith('pitch-GK')) return 'GK'
    if (slotId.startsWith('pitch-DEF')) return 'DEF'
    if (slotId.startsWith('pitch-MID')) return 'MID'
    if (slotId.startsWith('pitch-ATT')) return 'ATT'
    if (slotId.startsWith('sub')) return 'SUB'
    if (slotId.startsWith('reserve')) return 'RES'
    if (slotId.startsWith('ir')) return 'IR'
    return '+'
}

export function isEligible(rosterPlayer: { player: { team: { leagueId: number } | null } }): boolean {
    return isPremierLeagueEligible(rosterPlayer.player.team?.leagueId)
}

export function formatCountdown(target: Date, current: Date): string {
    const diffMs = target.getTime() - current.getTime()
    if (diffMs <= 0) return 'Locked'
    const totalSeconds = Math.floor(diffMs / 1000)
    const days = Math.floor(totalSeconds / 86400)
    const hours = Math.floor((totalSeconds % 86400) / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    if (days > 0) return `${days}d ${hours}h`
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
}

// Unlike assignAllRows in lib/lineupAssignment, this places any unpinned player by position,
// not only those with slotOrder 0. See Issue #42.
export function assignLineupRows<T extends SlotAssignable>(
    rows: { label: string; slots: FormationSlot[] }[],
    starters: T[]
) {
    const allSlots = rows.flatMap(row => row.slots)
    const assignments: (T | null)[] = Array(allSlots.length).fill(null)
    const remaining = [...starters]

    // First pass: pin players to the slot their slotOrder points at
    starters.forEach(player => {
        const index = player.slotOrder
        if (index >= 0 && index < allSlots.length && assignments[index] === null) {
            assignments[index] = player
            remaining.splice(remaining.findIndex(candidate => candidate.id === player.id), 1)
        }
    })

    // Second pass: fill the empty slots by their natural position
    assignments.forEach((assigned, index) => {
        if (assigned !== null) return
        const matchIndex = remaining.findIndex(player => {
            const positionType = getPositionType(player.player.detailed_position_id, player.player.position_id)
            return positionType !== null && canFillSlot(allSlots[index], positionType)
        })
        if (matchIndex !== -1) {
            assignments[index] = remaining[matchIndex]
            remaining.splice(matchIndex, 1)
        }
    })

    let slotIndex = 0
    const result = rows.map(row => ({ ...row, assigned: row.slots.map(() => assignments[slotIndex++]) }))

    return { result, overflow: remaining }
}
