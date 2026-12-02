export const THEME_COOKIE_NAME = 'theme'

export type ThemePreference = 'light' | 'dark' | 'system'

export function parseThemePreference(rawValue: string | undefined): ThemePreference {
    return rawValue === 'light' || rawValue === 'dark' ? rawValue: 'system'
}

export function themeToDataAttribute(preference: ThemePreference): 'light' | 'dark' | undefined {
    return preference === 'system' ? undefined: preference
}

export function isThemePreference(value: unknown): value is ThemePreference {
    return value === 'light' || value === 'dark' || value === 'system'
}