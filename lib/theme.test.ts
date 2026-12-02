import { isThemePreference, parseThemePreference, themeToDataAttribute } from './theme'

describe('parseThemePreference', () => {
    it('returns dark when the cookie value is dark', () => {
        expect(parseThemePreference('dark')).toBe('dark')
    })

    it('returns system when there is no cookie', () => {
        expect(parseThemePreference(undefined)).toBe('system')
    })

    it('returns light when the cookie. value is light', () => {
        expect(parseThemePreference('light')).toBe('light')
    })

    it('returns system for an unrecognized value', () => {
        expect(parseThemePreference('purple')).toBe('system')
    })

    it('returns system for a value with the wrong casing', () => {
        expect(parseThemePreference('Dark')).toBe('system')
    })
})

describe('themeToDataAttribute', () => {
    it('returns undefined for system so no attribue is rendered', () => {
        expect(themeToDataAttribute('system')).toBeUndefined()
    })

    it('returns light for light', () => {
        expect(themeToDataAttribute('light')).toBe('light')
    })

    it('returns dark for dark', () => {
        expect(themeToDataAttribute('dark')).toBe('dark')
    })
})

describe('isThemePreference', () => {
    it.each(['light', 'dark', 'system'])('accepts %s', (value) => {
        expect(isThemePreference(value)).toBe(true)
    })

    it.each(['purple', 'Dark', '', undefined, null, 1, {}])('rejects %s', (value) => {
        expect(isThemePreference(value)).toBe(false)
    })
})