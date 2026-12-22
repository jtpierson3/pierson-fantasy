import { isPremierLeagueEligible } from '@/lib/playerEligibility'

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