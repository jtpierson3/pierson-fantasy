export const THEME_COOKIE_NAME = 'theme'

export const THEME_PREFERENCES = ['light', 'dark', 'system'] as const
export type ThemePreference = (typeof THEME_PREFERENCES)[number]

export function isThemePreference(value: unknown): value is ThemePreference {
    return THEME_PREFERENCES.includes(value as ThemePreference)
}

export function parseThemePreference(rawValue: string | undefined): ThemePreference {
    return isThemePreference(rawValue) ? rawValue : 'system'
}

export function themeToDataAttribute(
    preference: ThemePreference,
): Exclude<ThemePreference, 'system'> | undefined {
    return preference === 'system' ? undefined: preference
}
