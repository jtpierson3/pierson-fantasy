import { NextResponse } from 'next/server'
import { requireAutomationSecret } from '@/lib/automationAuth'
import {
    getCurrentWaiverRunStatus,
    processAllLeagues,
    recordWaiverRun,
} from '@/lib/waiverProcessing'
import { getSkipMessage } from '@/lib/waiverWindowStatus'

export async function POST(req: Request) {
    const authResult = requireAutomationSecret(req)
    if (!authResult.ok) return NextResponse.json({ error: authResult.error }, { status: authResult.status })

    try {
        const { waiverWindow, status } = await getCurrentWaiverRunStatus()
        if (!status.runAllowed || !waiverWindow) {
            return NextResponse.json({ message: getSkipMessage(status) })
        }

        const { results, allSucceeded } = await processAllLeagues()
        if (allSucceeded) await recordWaiverRun(waiverWindow.gameweekStart, null)

        return NextResponse.json(
            { success: allSucceeded, results },
            { status: allSucceeded ? 200 : 500 }
        )
    } catch (err) {
        console.error('[transfer-and-waiver-processing] error:', err)
        return NextResponse.json({ error: 'Failed to process' }, { status: 500 })
    }
}
