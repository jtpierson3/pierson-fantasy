export type WaiverWindow = { closesAt: Date; gameweekStart: Date }

export type WaiverRunRecord = {
    processedAt: Date
    processedBy: { id: string; username: string } | null
}

export type WaiverRanBy =
    | { kind: 'automation' }
    | { kind: 'admin'; id: string; username: string }

export type WaiverRunStatus =
    | { state: 'no-window'; runAllowed: false }
    | { state: 'waiting'; opensAt: Date; runAllowed: false }
    | { state: 'overdue'; minutesLate: number; runAllowed: true }
    | { state: 'done'; ranAt: Date; ranBy: WaiverRanBy; runAllowed: false }

const MILLISECONDS_PER_MINUTE = 60 * 1000

export function getSkipMessage(status: WaiverRunStatus): string {
    switch (status.state) {
        case 'no-window':
            return 'No upcoming waiver window - nothing to process'
        case 'waiting':
            return 'Waiver window is not open yet - nothing to process'
        case 'done':
            return 'Waiver window was already run - nothing to process'
        case 'overdue':
            return 'Waiver window is runnable'
    }
}

/**
 * Where a Waiver window stands right now, and whether a Waiver run may start.
 * Checks a run in this order on purpose: a window that has ended is gone even if
 * a run was recorded, and a recorded run always wins over "waiting".
 */
export function getWaiverRunStatus(
    now: Date,
    window: WaiverWindow | null,
    run: WaiverRunRecord | null,
): WaiverRunStatus {
    if (!window || now.getTime() >= window.gameweekStart.getTime()) {
        return { state: 'no-window', runAllowed: false }
    }

    if (run) {
        return {
            state: 'done',
            ranAt: run.processedAt,
            ranBy: run.processedBy
                ? { kind: 'admin', id: run.processedBy.id, username: run.processedBy.username }
                : { kind: 'automation' },
            runAllowed: false,
        }
    }

    if (now.getTime() < window.closesAt.getTime()) {
        return { state: 'waiting', opensAt: window.closesAt, runAllowed: false }
    }

    const minutesLate = Math.floor(
        (now.getTime() - window.closesAt.getTime()) / MILLISECONDS_PER_MINUTE
    )
    return { state: 'overdue', minutesLate, runAllowed: true }
}
