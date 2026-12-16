import { act, fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { CLOSE_DELAY_MILLISECONDS, DropdownMenu } from './DropdownMenu'

function renderMenu(props: Partial<ComponentProps<typeof DropdownMenu>> = {}) {
    render(
        <>
            <DropdownMenu label="FPL" {...props}>
                <a href="/admin/users">Users</a>
            </DropdownMenu>
            <button type="button">Outside</button>
        </>
    )
    return screen.getByRole('button', { name: /FPL/ })
}

describe('DropdownMenu', () => {
    afterEach(() => {
        vi.useRealTimers()
    })

    it('starts closed with its link hidden', () => {
        const heading = renderMenu()
        expect(heading).toHaveAttribute('aria-expanded', 'false')
        expect(screen.queryByRole('link', { name: 'Users' })).not.toBeInTheDocument()
    })

    it('opens when the mouse hovers the heading', async () => {
        const user = userEvent.setup()
        const heading = renderMenu()

        await user.hover(heading)

        expect(heading).toHaveAttribute('aria-expanded', 'true')
        expect(screen.getByRole('link', { name: 'Users' })).toBeInTheDocument()
    })

    it('stays open until the close delay has passed after the mouse leaves', async () => {
        vi.useFakeTimers()
        const heading = renderMenu()
        fireEvent.pointerEnter(heading, { pointerType: 'mouse' })
        fireEvent.pointerLeave(heading, { pointerType: 'mouse' })

        act(() => { vi.advanceTimersByTime(CLOSE_DELAY_MILLISECONDS - 1) })
        expect(heading).toHaveAttribute('aria-expanded', 'true')

        act(() => { vi.advanceTimersByTime(1) })
        expect(heading).toHaveAttribute('aria-expanded', 'false')
    })

    it('stays open when the mouse comes back before the close delay passes', async () => {
        vi.useFakeTimers()
        const heading = renderMenu()
        fireEvent.pointerEnter(heading, { pointerType: 'mouse' })
        fireEvent.pointerLeave(heading, { pointerType: 'mouse' })
        act(() => { vi.advanceTimersByTime(CLOSE_DELAY_MILLISECONDS - 1) })

        fireEvent.pointerEnter(heading, { pointerType: 'mouse' })
        act(() => { vi.advanceTimersByTime(CLOSE_DELAY_MILLISECONDS * 2) })

        expect(heading).toHaveAttribute('aria-expanded', 'true')
    })

    it('opens when the heading gets keyboard focus', async () => {
        const user = userEvent.setup()
        const heading = renderMenu()

        await user.tab()

        expect(heading).toHaveFocus()
        expect(heading).toHaveAttribute('aria-expanded', 'true')
    })

    it('keeps a hover-opened menu open when the heading is clicked', async () => {
        const user = userEvent.setup()
        const heading = renderMenu()
        await user.hover(heading)

        await user.click(heading)

        expect(heading).toHaveAttribute('aria-expanded', 'true')
    })

    it('toggles on click when there is no hover, as on a touch screen', () => {
        const heading = renderMenu()

        fireEvent.click(heading)
        expect(heading).toHaveAttribute('aria-expanded', 'true')

        fireEvent.click(heading)
        expect(heading).toHaveAttribute('aria-expanded', 'false')
    })

    it('closes on Escape and puts focus back on the heading', async () => {
        const user = userEvent.setup()
        const heading = renderMenu()
        await user.tab()
        await user.tab()
        expect(screen.getByRole('link', { name: 'Users' })).toHaveFocus()

        await user.keyboard('{Escape}')

        expect(heading).toHaveAttribute('aria-expanded', 'false')
        expect(heading).toHaveFocus()
    })

    it('closes on Escape even when keyboard focus is not inside the menu', async () => {
        const user = userEvent.setup()
        const heading = renderMenu()
        await user.hover(heading)
        expect(heading).toHaveAttribute('aria-expanded', 'true')

        await user.keyboard('{Escape}')

        expect(heading).toHaveAttribute('aria-expanded', 'false')
    })

    it('leaves focus where it was when Escape closes a menu that did not have focus', async () => {
        const user = userEvent.setup()
        const heading = renderMenu()
        const outsideButton = screen.getByRole('button', { name: 'Outside' })
        await user.click(outsideButton)
        await user.hover(heading)

        await user.keyboard('{Escape}')

        expect(heading).toHaveAttribute('aria-expanded', 'false')
        expect(outsideButton).toHaveFocus()
    })

    it('closes when something outside is clicked', async () => {
        const user = userEvent.setup()
        const heading = renderMenu()
        await user.hover(heading)

        await user.click(screen.getByRole('button', { name: 'Outside' }))

        expect(heading).toHaveAttribute('aria-expanded', 'false')
    })

    it('closes when keyboard focus moves out of the menu', async () => {
        const user = userEvent.setup()
        const heading = renderMenu()
        await user.tab()
        await user.tab()
        await user.tab()

        expect(screen.getByRole('button', { name: 'Outside' })).toHaveFocus()
        expect(heading).toHaveAttribute('aria-expanded', 'false')
    })

    it('closes when a link inside it is chosen', async () => {
        const user = userEvent.setup()
        const heading = renderMenu()
        await user.hover(heading)

        await user.click(screen.getByRole('link', { name: 'Users' }))

        expect(heading).toHaveAttribute('aria-expanded', 'false')
    })

    it('makrs the heading as active only when told it is', () => {
        const { rerender } = render(<DropdownMenu label="FPL">links</DropdownMenu>)
        const heading = screen.getByRole('button', { name: /FPL/ })
        expect(heading).not.toHaveAttribute('data-active', 'true')

        rerender(<DropdownMenu label="FPL" isActive>links</DropdownMenu>)
        expect(heading).toHaveAttribute('data-active', 'true')
    })
})
