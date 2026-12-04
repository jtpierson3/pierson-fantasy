import { fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { vi } from 'vitest'
import { Modal } from './Modal'

// Escape on a real <dialog> fires a cancelable 'cancel' event. fireevent has no
// .cancel shortcut. Returns false if something called preventDefault().
function pressEscape(dialog: HTMLElement) {
    return fireEvent(dialog, new Event('cancel', { cancelable: true }))
}

describe('Modal', () => {
    it('shows its title and children when open', () => {
        render(
            <Modal open onClose={() => {}} title="Claim Saka">
                Body text
            </Modal>
        )
        expect(screen.getByRole('dialog')).toBeInTheDocument()
        expect(screen.getByText('Claim Saka')).toBeInTheDocument()
        expect(screen.getByText('Body text')).toBeInTheDocument()
    })

    it('is not available to the user when closed', () => {
        render(
            <Modal open={false} onClose={() => {}} title="Claim Saka">
                Body text
            </Modal>
        )
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('is named by its title so screen readers announce it', () => {
        render(
            <Modal open onClose={() => {}} title="Claim Saka">
                Body text
            </Modal>
        )
        expect(screen.getByRole('dialog', { name: 'Claim Saka' })).toBeInTheDocument()
    })

    it('renders a footer when one is provided', () => {
        render(
            <Modal open onClose={() => {}} title="T" footer={<button>Save</button>}>
                Body
            </Modal>
        )
        expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
    })

    it('calls onClose when Escape is pressed', () => {
        const onClose = vi.fn()
        render(<Modal open onClose={onClose} title="T">Body</Modal>)

        pressEscape(screen.getByRole('dialog'))

        expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('calls onClose when the backdrop is clicked but not when the panel is', async () => {
        const user = userEvent.setup()
        const onClose = vi.fn()
        render(<Modal open onClose={onClose} title="T">Body text</Modal>)

        await user.click(screen.getByText('Body text'))
        expect(onClose).not.toHaveBeenCalled()

        await user.click(screen.getByRole('dialog'))
        expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('ignores Escape and backdrop clicks when not dismissible', async () => {
        const user = userEvent.setup()
        const onClose = vi.fn()
        render(<Modal open onClose={onClose} title="T" dismissable={false}>Body</Modal>)
        const dialog = screen.getByRole('dialog')

        expect(pressEscape(dialog)).toBe(false)
        await user.click(dialog)

        expect(onClose).not.toHaveBeenCalled()
    })

    it.each([
        ['sm', 'max-w-sm'],
        ['md', 'max-w-md'],
    ] as const)('applies the %s. size', (size, expectedClass) => {
        render(<Modal open onClose={() => {}} title="T" size={size}>Body</Modal>)
        expect(screen.getByRole('dialog')).toHaveClass(expectedClass)
    })
})
