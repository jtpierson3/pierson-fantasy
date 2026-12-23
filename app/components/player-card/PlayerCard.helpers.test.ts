import { getSideBorderClass } from '@/app/components/player-card/PlayerCard.helpers'

describe('getSideBorderClass', () => {
    it('uses the home and away colors', () => {
        expect(getSideBorderClass(true)).toBe('border-side-home')
        expect(getSideBorderClass(false)).toBe('border-side-away')
    })

    it('falls back to a neutral border when the side is unknown', () => {
        expect(getSideBorderClass(undefined)).toBe('border-surface')
    })
})
