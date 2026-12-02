import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
    it('renders its children', () => {
        render(<Button>Save</Button>)
        expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
    })

    it('defaults to type="button" so it does not submit forms by accident', () => {
        render(<Button>Save</Button>)
        expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
    })

    it('allows type to be overridden', () => {
        render(<Button type="submit">Save</Button>)
        expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
    })

    it('uses the primary variant and md size by default', () => {
        render(<Button>Save</Button>)
        expect(screen.getByRole('button')).toHaveClass('bg-accent', 'px-4')
    })

    it.each([
        ['primary', 'bg-accent'],
        ['secondary', 'bg-surface-raised'],
        ['danger', 'bg-danger'],
        ['ghost', 'hover:bg-surface-sunken'],
    ] as const)('applies the %s variant', (variant, expectedClass) => {
        render(<Button variant={variant}>Go</Button>)
        expect(screen.getByRole('button')).toHaveClass(expectedClass)
    })

    it('applies the sm size', () => {
        render(<Button size="sm">Go</Button>)
        expect(screen.getByRole('button')).toHaveClass('px-3', 'text-sm')
    })

    it('lets className override conflicting default classes', () => {
        render(<Button className="px-8">Go</Button>)
        const button = screen.getByRole('button')
        expect(button).toHaveClass('px-8')
        expect(button).not.toHaveClass('px-4')
    })

    it('calls onClick when clicked', async () => {
        const user = userEvent.setup()
        const onClick = vi.fn()
        render(<Button onClick={onClick}>Go</Button>)

        await user.click(screen.getByRole('button'))

        expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('does not call onClick when disabled', async () => {
        const user = userEvent.setup()
        const onClick = vi.fn()
        render(<Button disabled onClick={onClick}>Go</Button>)

        await user.click(screen.getByRole('button'))

        expect(onClick).not.toHaveBeenCalled()
    })
})