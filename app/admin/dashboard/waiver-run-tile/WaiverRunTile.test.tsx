import { fireEvent, render, screen } from '@testing-library/react'
import WaiverRunTile from '@/app/admin/dashboard/waiver-run-tile/WaiverRunTile'
import type { WaiverRunStatus } from '@/lib/waiverWindowStatus'

const overdueStatus: WaiverRunStatus = { state: 'overdue', minutesLate: 63, runAllowed: true }
const doneStatus: WaiverRunStatus = {
    state: 'done',
    ranAt: new Date('2026-12-17T18:00:00Z'),
    ranBy: { kind: 'automation' },
    runAllowed: false,
}

describe('WaiverRunTile', () => {
    it('renders no button when no onActivate is given', () => {
        render(<WaiverRunTile status={doneStatus} />)
        expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })

    it('renders a button that calls onActivate once when clicked', () => {
        const onActivate = vi.fn()
        render(<WaiverRunTile status={overdueStatus} onActivate={onActivate} />)
        fireEvent.click(screen.getByRole('button'))
        expect(onActivate).toHaveBeenCalledTimes(1)
    })

    it('shows the Waiver Claims label', () => {
        render(<WaiverRunTile status={overdueStatus} />)
        expect(screen.getByText('Waiver Claims')).toBeInTheDocument()
    })
})
