'use client'

import { THEME_PREFERENCES, type ThemePreference } from '@/lib/theme'
import { useThemePreference } from './useThemePreference'
import styles from './ThemePicker.module.css'

const THEME_LABELS: Record<ThemePreference, string> = {
    light: 'Light',
    dark: 'Dark',
    system: 'System',
}

type ThemePickerProps = {
    savedTheme: ThemePreference
}

export function ThemePicker({ savedTheme }: ThemePickerProps) {
    const { theme, errorMessage, selectTheme } = useThemePreference(savedTheme)

    return (
        <fieldset className={styles.picker}>
            <legend className={styles.legend}>Theme</legend>
            <div className={styles.options}>
                {THEME_PREFERENCES.map((option) => (
                    <label key={option} className={styles.option}>
                        <input
                            type="radio"
                            name="theme"
                            value={option}
                            checked={theme === option}
                            onChange={() => selectTheme(option)}
                            className={styles.input}
                        />
                        {THEME_LABELS[option]}
                    </label>
                ))}
            </div>
            {errorMessage && (
                <p role="alert" className={styles.error}>
                    {errorMessage}
                </p>
            )}
        </fieldset>
    )
}
