import { parseThemePreference } from './theme'

describe('parseThemePreference', () => {
    it('returns dark when the cookie value is dark', () => {
        expect(parseThemePreference('dark')).toBe('dark')
    })
})