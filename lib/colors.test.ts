import { getContrastTone } from './colors'

describe('getContrastTone', () => {
    it('picks dark text on white', () => {
        expect(getContrastTone('#FFFFFF')).toBe('dark')
    })

    it('picks light text on black', () => {
        expect(getContrastTone('#000000')).toBe('light')
    })

    it('accepts 3-digit hex', () => {
        expect(getContrastTone('#fff')).toBe('dark')
        expect(getContrastTone('#000')).toBe('light')
    })

    it('is case-insensitive', () => {
        expect(getContrastTone('#ffffff')).toBe('dark')
    })

    it('handles mid-tones and saturated colors', () => {
        expect(getContrastTone('#6B7280')).toBe('light')
        expect(getContrastTone('#FFFC00')).toBe('dark')
    })

    it('returns null when it cannot read the color', () => {
        expect(getContrastTone(null)).toBeNull()
        expect(getContrastTone(undefined)).toBeNull()
        expect(getContrastTone('')).toBeNull()
        expect(getContrastTone('red')).toBeNull()
        expect(getContrastTone('#12')).toBeNull()
        expect(getContrastTone('ffffff')).toBeNull()
    })
})
