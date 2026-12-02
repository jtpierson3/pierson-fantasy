export const THEME_COOKIE_NAME = 'theme'

export type ThemePreference = 'light' | 'dark' | 'system'

export function parseThemePreference(rawValue: string | undefined): ThemePreference {
    return rawValue === 'light' || rawValue === 'dark' ? rawValue: 'system'
}

export function themeToDataAttribute(preference: ThemePreference): 'light' | 'dark' | undefined {
    return preference === 'system' ? undefined: preference
}