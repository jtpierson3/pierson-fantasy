import { NextResponse } from 'next/server'
import { requireLeagueAdmin } from '@/lib/apiAuth'
import { getRejectionMessage, runWaiverWindow } from '@/lib/waiverProcessing'

export async function POST(req: Request) {
    const authResult = await requireLeagueAdmin()
    if (!authResult.ok) {
        return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }

    try {
        const body = await req.json().catch(() => null)
        const expectedGameweekStart = new Date(body?.gameweekStart)
        if (typeof body?.gameweekStart !== 'string' || Number.isNaN(expectedGameweekStart.getTime())) {
            return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
        }

        const outcome = await runWaiverWindow({
            processedById: authResult.user.id,
            expectedGameweekStart,
        })

        if (outcome.kind === 'success') {
            return NextResponse.json({ success: true, results: outcome.results })
        }
        if (outcome.kind === 'failed') {
            return NextResponse.json(
                {
                    error: 'Some leagues failed to process. The run was not recorded, so you can run it again.',
                    results: outcome.results,
                },
                { status: 500 }
            )
        }

        return NextResponse.json({ error: getRejectionMessage(outcome) }, { status: 409 })
    } catch (err) {
        console.error('[admin/waiver-run] error:', err)
        return NextResponse.json({ error: 'Failed to run waivers' }, { status: 500 })
    }
}
