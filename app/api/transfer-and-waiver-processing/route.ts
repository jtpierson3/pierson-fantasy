import { NextResponse } from 'next/server'
import { requireAutomationSecret } from '@/lib/automationAuth'
import { getRejectionMessage, runWaiverWindow } from '@/lib/waiverProcessing'

export async function POST(req: Request) {
    const authResult = requireAutomationSecret(req)
    if (!authResult.ok) return NextResponse.json({ error: authResult.error }, { status: authResult.status })

    try {
        const outcome = await runWaiverWindow({ processedById: null })

        if (outcome.kind === 'success') {
            return NextResponse.json({ success: true, results: outcome.results })
        }

        if (outcome.kind === 'failed') {
            return NextResponse.json({ success: false, results: outcome.results }, { status: 500 })
        }

        return NextResponse.json({ message: getRejectionMessage(outcome) })
    } catch (err) {
        console.error('[transfer-and-waiver-processing] error:', err)
        return NextResponse.json({ error: 'Failed to process' }, { status: 500 })
    }
}
