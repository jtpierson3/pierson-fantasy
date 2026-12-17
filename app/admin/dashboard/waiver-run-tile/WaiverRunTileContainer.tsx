'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import ConfirmDialog from '@/app/components/ConfirmDialog'
import WaiverRunTile from '@/app/admin/dashboard/waiver-run-tile/WaiverRunTile'
import type { WaiverRunStatus } from '@/lib/waiverWindowStatus'

const RUN_WAIVERS_REQUEST = {
    title: 'Run waivers now?',
    message:
        "Process all pending transfer bids and waiver claims for every league now? This can't be undone.",
    confirmLabel: 'Run waivers',
}

const RUN_WAIVERS_ERROR_MESSAGE = 'Failed to run waivers'

type Props = {
    status: WaiverRunStatus
    gameweekStart: string | null
}

export default function WaiverRunTileContainer({ status, gameweekStart }: Props) {
    const router = useRouter()
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [isRunning, setIsRunning] = useState(false)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)

    const canRun = status.runAllowed && gameweekStart !== null

    function closeDialog() {
        setIsDialogOpen(false)
        setErrorMessage(null)
    }

    async function runWaivers() {
        setIsRunning(true)
        setErrorMessage(null)
        try {
            const response = await fetch('/api/admin/waiver-run', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ gameweekStart }),
            })
            const data = await response.json().catch(() => null)
            if (!response.ok) throw new Error(data?.error ?? RUN_WAIVERS_ERROR_MESSAGE)
            closeDialog()
        } catch (err) {
            setErrorMessage(err instanceof Error ? err.message : RUN_WAIVERS_ERROR_MESSAGE)
        } finally {
            setIsRunning(false)
            router.refresh()
        }
    }

    return (
        <>
            <WaiverRunTile status={status} onActivate={canRun ? () => setIsDialogOpen(true) : undefined} />
            <ConfirmDialog
                request={isDialogOpen ? RUN_WAIVERS_REQUEST : null}
                loading={isRunning}
                error={errorMessage}
                onConfirm={runWaivers}
                onCancel={closeDialog}
            />
        </>
    )
}
