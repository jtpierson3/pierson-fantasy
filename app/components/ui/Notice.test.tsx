import { render, screen } from '@testing-library/react'
import { Notice } from '@/app/components/ui/Notice'

describe('Notice', () => {
    it('renders its children', () => {
        render(<Notice>Lineup is locked</Notice>)
        expect(screen.getByText('Lineup is locked')).toBeInTheDocument()
    })

    it('uses the neutral tone by default', () => {
        render(<Notice>Lineup is locked</Notice>)
        expect(screen.getByText('Lineup is locked')).toHaveClass('bg-surface-sunken')
    })

    it.each([
        ['neutral', 'bg-surface-sunken'],
        ['info', 'bg-info'],
        ['warning', 'bg-warning'],
        ['danger', 'bg-danger-soft'],
    ] as const)('applies the %s tone', (tone, expectedClass) => {
        render(<Notice tone={tone}>Lineup is locked</Notice>)
        expect(screen.getByText('Lineup is locked')).toHaveClass(expectedClass)
    })

    it('has no role unless the caller sets one', () => {
        render(<Notice tone="danger">Lineup is locked</Notice>)
        expect(screen.getByText('Lineup is locked')).not.toHaveAttribute('role')
    })

    it('passes a role through so an error can be announced', () => {
        render(<Notice tone="danger" role="alert">Failed to save</Notice>)
        expect(screen.getByRole('alert')).toHaveTextContent('Failed to save')
    })

    it('passes extra props and className through', () => {
        render(<Notice data-testid="lock-notice" className="mb-4">Lineup is locked</Notice>)
        const notice = screen.getByTestId('lock-notice')
        expect(notice).toHaveClass('mb-4')
    })
})
