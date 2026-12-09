import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { Expandable } from './Expandable'

describe('Expandable', () => {
    it('shows the header inside a button and hides the panel at first', () => {
        render(<Expandable header="Arsenal">Injured players</Expandable>)
        expect(screen.getByRole('button', { name: /Arsenal/ })).toBeInTheDocument()
        expect(screen.queryByText('Injured players')).not.toBeInTheDocument()
    })

    it('starts closed and reports it with aria-expanded', () => {
        render(<Expandable header="Arsenal">Injured players</Expandable>)
        expect(screen.getByRole('button', { name: /Arsenal/ })).toHaveAttribute('aria-expanded', 'false')
    })

    it('opens when the header is pressed and closes when pressed again', async () => {
        const user = userEvent.setup()
        render(<Expandable header="Arsenal">Injured players</Expandable>)
        const button = screen.getByRole('button', { name: /Arsenal/ })

        await user.click(button)
        expect(screen.getByText('Injured players')).toBeInTheDocument()
        expect(button).toHaveAttribute('aria-expanded', 'true')

        await user.click(button)
        expect(screen.queryByText('Injured players')).not.toBeInTheDocument()
        expect(button).toHaveAttribute('aria-expanded', 'false')
    })

    it('can start with defaultOpen', () => {
        render(<Expandable header="Arsenal" defaultOpen>Injured players</Expandable>)
        expect(screen.getByText('Injured players')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /Arsenal/ })).toHaveAttribute('aria-expanded', 'true')
    })

    it('links the button to the panel it controls while open', async () => {
        const user = userEvent.setup()
        render(<Expandable header="Arsenal">Injured players</Expandable>)
        const button = screen.getByRole('button', { name: /Arsenal/ })
        expect(button).not.toHaveAttribute('aria-controls')

        await user.click(button)
        const panel = screen.getByRole('region', { name: /Arsenal/ })
        expect(button).toHaveAttribute('aria-controls', panel.id)
    })

    it('shows trailing content inside the button', () => {
        render(<Expandable header="Arsenal" trailing="3">Injured players</Expandable>)
        expect(screen.getByRole('button', { name: /Arsenal.*3/ })).toBeInTheDocument()
    })

    it('keeps several expandables open independently', async () => {
        const user = userEvent.setup()
        render(
            <>
                <Expandable header="Arsenal">Arsenal players</Expandable>
                <Expandable header="Chelsea">Chelsea players</Expandable>
            </>
        )
        await user.click(screen.getByRole('button', { name: /Arsenal/ }))
        await user.click(screen.getByRole('button', { name: /Chelsea/ }))
        expect(screen.getByText('Arsenal players')).toBeInTheDocument()
        expect(screen.getByText('Chelsea players')).toBeInTheDocument()
    })

    it('passes className and extra div props to the outer element', () => {
        render(<Expandable header="Arsenal" className="custom" data-testid="root">Injured players</Expandable>)
        expect(screen.getByTestId('root')).toHaveClass('custom')
    })
})
