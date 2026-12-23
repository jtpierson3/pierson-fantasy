import { getStatusBadgeClass } from '@/app/components/player-list-row/PlayerListRow.helpers'

const positionColor = 'bg-position-defender text-position-defender-content'

describe("getStatusBadgeClass", () => {
    it('shows the injured reserve style when the player is on IR', () => {
        expect(getStatusBadgeClass(true, true, positionColor)).toBe(
            'bg-danger-soft text-danger-soft-content border-danger-soft-content/30',
        )
    })

    it('puts IR ahead of ineligible', () => {
        expect(getStatusBadgeClass(true, false, positionColor)).toBe(
            'bg-danger-soft text-danger-soft-content border-danger-soft-content/30'
        )
    })

    it('shows the warning style when the player is not eligible', () => {
        expect(getStatusBadgeClass(false, false, positionColor)).toBe(
            'bg-warning text-warning-content border-warning-content/30'
        )
    })

    it('passes the position color through for a normal player', () => {
        expect(getStatusBadgeClass(false, true, positionColor)).toBe(positionColor)
    })
})
