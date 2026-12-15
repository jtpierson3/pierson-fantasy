import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAutomationSecret } from '@/lib/automationAuth'
import { getCurrentWaiverWindow } from '@/lib/fixtureTiming'
import { processAllLeagues, recordWaiverRun } from '@/lib/waiverProcessing'
import { getWaiverRunStatus, type WaiverRunStatus, getSkipMessage } from '@/lib/waiverWindowStatus'

export async function POST(req: Request) {
    const authResult = requireAutomationSecret(req)
    if (!authResult.ok) return NextResponse.json({ error: authResult.error }, { status: authResult.status })

    try {
        const window = await getCurrentWaiverWindow()
        const run = window
            ? await prisma.waiverRun.findUnique({
                where: { gameweekStart: window.gameweekStart },
                select: {
                    processedAt: true,
                    processedBy: { select: { id: true, username: true } },
                },
            })
            : null

        const status = getWaiverRunStatus(new Date(), window, run)
        if (!status.runAllowed || !window) {
            return NextResponse.json({ message: getSkipMessage(status) })
        }

        const { results, allSucceeded } = await processAllLeagues()
        if (allSucceeded) await recordWaiverRun(window.gameweekStart, null)

        return NextResponse.json(
            { success: allSucceeded, results },
            { status: allSucceeded ? 200 : 500 }
        )
    } catch (err) {
        console.error('[transfer-and-waiver-processing] error:', err)
        return NextResponse.json({ error: 'Failed to process' }, { status: 500 })
    }
}
