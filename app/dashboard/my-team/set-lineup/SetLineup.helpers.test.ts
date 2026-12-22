import {
    assignLineupRows,
    formatCountdown,
    isEligible,
    slotLabel
} from '@/app/dashboard/my-team/set-lineup/SetLineup.helpers'
import { COMPETITIONS } from '@/lib/sportmonksConstants'
import type { FormationSlot } from '@/lib/formations'

const second = 1000
const minute = 60 * second
const hour = 60 * minute
const day = 24 * hour

const current = new Date('2026-12-01T12:00:00.000Z')

function countdownWith(millisecondsLeft: number) {
    return formatCountdown(new Date(current.getTime() + millisecondsLeft), current)
}

describe('formatCountdown', () => {
    it.each([
        ['at the lock time', 0, 'Locked'],
        ['after the lock time', -minute, 'Locked'],
        ['with one second left', second, '0m'],
        ['just under an hour', hour - second, '59m'],
        ['at exactly an hour', hour, '1h 0m'],
        ['with an hour and a half left', hour + 30 * minute, '1h 30m'],
        ['just under a day', day - second, '23h 59m'],
        ['at exactly a day', day, '1d 0h'],
        ['with days left, leaving out the minutes', 2 * day + 3 * hour + 59 * minute, '2d 3h'],
    ])('reads correctly %s', (_name, millisecondsLeft, expected) => {
        expect(countdownWith(millisecondsLeft)).toBe(expected)
    })
})

describe('slotLabel', () => {
    it.each([
        ['pitch-GK-0', 'GK'],
        ['pitch-DEF-3', 'DEF'],
        ['pitch-MID-1', 'MID'],
        ['pitch-ATT-2', 'ATT'],
        ['sub-0', 'SUB'],
        ['reserve-6', 'RES'],
        ['ir-3', 'IR'],
        ['nowhere', '+'],
    ])('labels %s as %s', (slotId, expected) => {
        expect(slotLabel(slotId)).toBe(expected)
    })
})

describe('isEligible', () => {
    it('is true for a player at a Premier League club', () => {
        const rosterPlayer = { player: { team: { leagueId: COMPETITIONS.premier_league.leagueId } } }
        expect(isEligible(rosterPlayer)).toBe(true)
    })

    it('is false for a player at a club in another league', () => {
        const rosterPlayer = { player: { team: { leagueId: COMPETITIONS.championship.leagueId } } }
        expect(isEligible(rosterPlayer)).toBe(false)
    })

    it('is false for a player with no club', () => {
        expect(isEligible({ player: { team: null } })).toBe(false)
    })
})

const goalkeeper = { position_id: 24, detailed_position_id: null }
const centerBack = { position_id: null, detailed_position_id: 148 }
const winger = { position_id: null, detailed_position_id: 152 }
const striker = { position_id: null, detailed_position_id: 151 }

const rows: { label: string; slots: FormationSlot[] }[] = [
    { label: 'GK', slots: [{ type: 'fixed', position: 'GK' }] },
    { label: 'DEF', slots: [{ type: 'fixed', position: 'CB' }, { type: 'flexible', positions: ['W', 'FB'], label: 'W/FB' }] },
]

function starter(id: string, slotOrder: number, player: { position_id: number | null; detailed_position_id: number | null }) {
    return {id, slotOrder, player}
}

function assignedIds(starters: ReturnType<typeof starter>[]) {
    return assignLineupRows(rows, starters).result.map(row => row.assigned.map(assigned => assigned?.id ?? null))
}

describe('assignLineupRows', () => {
    it('puts a player in the slot their slot order points at, even out of position', () => {
        expect(assignedIds([starter('striker', 0, striker)])).toEqual([['striker'], [null, null]])
    })

    it('moves a player whose slot is taken into a free slot that fits their position', () => {
        const starters = [starter('center-back', 1, centerBack), starter('keeper', 1, goalkeeper)]
        expect(assignedIds(starters)).toEqual([['keeper'], ['center-back', null]])
    })

    it('fills a flexible slot with any of the positions it accepts', () => {
        const starters = [starter('center-back', 1, centerBack), starter('winger', 1, winger)]
        expect(assignedIds(starters)).toEqual([[null], ['center-back', 'winger']])
    })

    it('reports a player with no free slot that fits as overflow', () => {
        const starters = [starter('center-back', 1, centerBack), starter('striker', 1, striker)]
        expect(assignLineupRows(rows, starters).overflow.map(player => player.id)).toEqual(['striker'])
    })
})
