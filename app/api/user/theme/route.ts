import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/apiAuth'
import { THEME_COOKIE_NAME, THEME_PREFERENCES, isThemePreference } from '@/lib/theme'

const THEME_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365

export async function PATCH(request: Request) {
    try {
        const authResult = await requireUser()
        if (!authResult.ok) {
            return NextResponse.json({ error: authResult.error }, { status: authResult.status })
        }
        const { user } = authResult

        const { theme } = await request.json()
        if (!isThemePreference(theme)) {
            return NextResponse.json(
                { error: `theme must be one of: ${THEME_PREFERENCES.join(',')}` },
                { status: 400 },
            )
        }

        await prisma.user.update({ where: { id: user.id }, data: { theme } })

        const response = NextResponse.json({ theme })
        response.cookies.set(THEME_COOKIE_NAME, theme, {
            path: '/',
            maxAge: THEME_COOKIE_MAX_AGE_SECONDS,
            sameSite: 'lax',
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
        })
        return response
    } catch (error) {
        console.error('[user-theme] error:', error)
        return NextResponse.json({ error: 'Failed to save theme' }, { status: 500 })
    }
}
