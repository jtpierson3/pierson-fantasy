import { fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { vi } from 'vitest'
import ConfirmDialog from './ConfirmDialog'

const request = { title: 'Delete team', message: 'This cannot be undone.' }

function renderDialog(overrides: Partial<React.ComponentProps<typeof ConfirmDialog>> = {}) {
    const props = {
        request,
        loading: false,
        error: null,
        onConfirm: vi.fn(),
        onCancel: vi.fn(),
        ...overrides,
    }
    render(<ConfirmDialog {...props} />)
    return props
}

describe('ConfirmDialog', () => {
    it('shows nothing when there is no request', () => {
        renderDialog({ request: null })
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('shows the title and message', () => {
        renderDialog()
        expect(screen.getByRole('dialog', { name: 'Delete team' })).toBeInTheDocument()
        expect(screen.getByText('This cannot be undone.')).toBeInTheDocument()
    })

    it('labels the confirm button Delete by default', () => {
        renderDialog()
        expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument()
    })

    it('uses a custom confirmLabel', () => {
        renderDialog({ request: { ...request, confirmLabel: 'Remove' } })
        expect(screen.getByRole('button', { name: 'Remove' })).toBeInTheDocument()
    })

    it('shows an error message', () => {
        renderDialog({ error: 'Something went wrong' })
        expect(screen.getByText('Something went wrong')).toBeInTheDocument()
    })

    it('shows Working... and disables both buttons while loading', () => {
        renderDialog({ loading: true })
        expect(screen.getByRole('button', { name: 'Working...' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    })

    it('calls the callbacks from the buttons', async () => {
        const user = userEvent.setup()
        const props = renderDialog()

        await user.click(screen.getByRole('button', { name: 'Cancel' }))
        await user.click(screen.getByRole('button', { name: 'Delete' }))

        expect(props.onCancel).toHaveBeenCalledTimes(1)
        expect(props.onConfirm).toHaveBeenCalledTimes(1)
    })

    it('can be dismissed with Escape', () => {
        const props = renderDialog()

        fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }))

        expect(props.onCancel).toHaveBeenCalledTimes(1)
    })

    it('cannot be dismissed with Escape while loading', () => {
        const props = renderDialog({ loading: true })
        fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }))
        expect(props.onCancel).not.toHaveBeenCalled()
    })
})
