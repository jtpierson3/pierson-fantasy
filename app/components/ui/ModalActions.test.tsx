import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { vi } from 'vitest'
import { ModalActions } from './ModalActions'

function renderActions(overrides: Partial<React.ComponentProps<typeof ModalActions>> = {}) {
    const props = {
        onCancel: vi.fn(),
        onConfirm: vi.fn(),
        confirmLabel: 'Submit Claim',
        ...overrides,
    }
    render(<ModalActions {...props} />)
    return props
}

describe('ModalActions', () => {
    it('shows Cancel and the confirm label', () => {
        renderActions()
        expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Submit Claim' })).toBeInTheDocument()
    })

    it('calls onCancel and onConfirm from their buttons', async () => {
        const user = userEvent.setup()
        const props = renderActions()

        await user.click(screen.getByRole('button', { name: 'Cancel' }))
        await user.click(screen.getByRole('button', { name: 'Submit Claim' }))

        expect(props.onCancel).toHaveBeenCalledTimes(1)
        expect(props.onConfirm).toHaveBeenCalledTimes(1)
    })

    it('shows the busy label and disables both buttons while busy', () => {
        renderActions({ busy: true, busyLabel: 'Submitting...' })
        expect(screen.getByRole('button', { name: 'Submitting...' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    })

    it('falls back to "Working..." when no busy label is given', () => {
        renderActions({ busy: true })
        expect(screen.getByRole('button', { name: 'Working...' })).toBeInTheDocument()
    })

    it('can disable only the confirm button', () => {
        renderActions({ confirmDisabled: true })
        expect(screen.getByRole('button', { name: 'Submit Claim' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled()
    })

    it('uses the primary style by default', () => {
        renderActions()
        expect(screen.getByRole('button', { name: 'Submit Claim' })).toHaveClass('bg-accent')
    })

    it('uses the danger style when asked', () => {
        renderActions({ confirmVariant: 'danger' })
        expect(screen.getByRole('button', { name: 'Submit Claim' })).toHaveClass('bg-danger')
    })
})