export type ThemePreference = 'light' | 'dark' | 'system'

export function parseThemePreference(rawValue: string | undefined): ThemePreference {
    return 'dark'
}