import { useRef, useState } from 'react'
import { themeToDataAttribute, type ThemePreference } from '@/lib/theme'

function applyThemeToDocument(theme: ThemePreference) {
    const attributeValue = themeToDataAttribute(theme)
    if (attributeValue) {
        document.documentElement.setAttribute('data-theme', attributeValue)
    } else {
        document.documentElement.removeAttribute('data-theme')
    }
}

export function useThemePreference(savedTheme: ThemePreference) {
    const [theme, setTheme] = useState(savedTheme)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const lastSavedThemeRef = useRef(savedTheme)
    const latestSelectionRef = useRef(0)

    async function selectTheme(nextTheme: ThemePreference) {
        const selectionNumber = ++latestSelectionRef.current

        setTheme(nextTheme)
        setErrorMessage(null)
        applyThemeToDocument(nextTheme)

        try {
            const response = await fetch('/api/user/theme', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ theme: nextTheme })
            })
            if (!response.ok) throw new Error('Theme save was rejected')

            if (selectionNumber === latestSelectionRef.current) {
                lastSavedThemeRef.current = nextTheme
            }
        } catch {
            if (selectionNumber !== latestSelectionRef.current) return

            setTheme(lastSavedThemeRef.current)
            applyThemeToDocument(lastSavedThemeRef.current)
            setErrorMessage('Could not save your theme. Please try again.')
        }
    }

    return { theme, errorMessage, selectTheme }
}
