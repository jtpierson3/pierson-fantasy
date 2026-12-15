import { NextResponse } from 'next/server'
import { requireAutomationSecret } from '@/lib/automationAuth'
import { processAllLeagues } from '@/lib/waiverProcessing'

export async function POST(req: Request) {
    const authResult = requireAutomationSecret(req)
    if (!authResult.ok) return NextResponse.json({ error: authResult.error }, { status: authResult.status })

    try {
        const { results, allSucceeded } = await processAllLeagues()
        return NextResponse.json({ success: allSucceeded, results }, { status: allSucceeded ? 200 : 500 })
    } catch (err) {
        console.error('[transfer-and-waiver-processing] error:', err)
        return NextResponse.json({ error: 'Failed to process' }, { status: 500 })
    }
}
