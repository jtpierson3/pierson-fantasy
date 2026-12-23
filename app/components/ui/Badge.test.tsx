import { render, screen } from '@testing-library/react'
import { Badge } from './Badge'

describe('Badge', () => {
    it('renders its children', () => {
        render(<Badge>Active</Badge>)
        expect(screen.getByText('Active')).toBeInTheDocument()
    })

    it('uses the neutral variant by default', () => {
        render(<Badge>Active</Badge>)
        expect(screen.getByText('Active')).toHaveClass('bg-surface-sunken')
    })

    it.each([
        ['neutral', 'bg-surface-sunken'],
        ['accent', 'bg-accent'],
        ['danger', 'bg-danger'],
        ['success', 'bg-success'],
        ['info', 'bg-info'],
        ['danger-soft', 'bg-danger-soft'],
    ] as const)('applies the %s variant', (variant, expectedClass) => {
        render(<Badge variant={variant}>Active</Badge>)
        expect(screen.getByText('Active')).toHaveClass(expectedClass)
    })

    it('lets className override conflicting variant classes', () => {
        render(<Badge variant="accent" className="bg-danger">Active</Badge>)
        const badge = screen.getByText('Active')
        expect(badge).toHaveClass('bg-danger')
        expect(badge).not.toHaveClass('bg-accent')
    })

    it('passes extra span props through', () => {
        render(<Badge title="Currently playing">Active</Badge>)
        expect(screen.getByText('Active')).toHaveAttribute('title', 'Currently playing')
    })
})
