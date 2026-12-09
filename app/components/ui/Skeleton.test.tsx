import { render, screen } from '@testing-library/react'
import { Skeleton } from './Skeleton'

describe('Skeleton', () => {
    it('renders like a placeholder block', () => {
        render(<Skeleton data-testid="skeleton" />)
        expect(screen.getByTestId('skeleton')).toBeInTheDocument()
    })

    it('is hidden from assistive technology', () => {
        render(<Skeleton data-testid="skeleton" />)
        expect(screen.getByTestId('skeleton')).toHaveAttribute('aria-hidden', 'true')
    })

    it('uses the sunken surface token and a pulse animation', () => {
        render(<Skeleton data-testid="skeleton" />)
        const skeleton = screen.getByTestId('skeleton')
        expect(skeleton).toHaveClass('bg-surface-sunken')
        expect(skeleton).toHaveClass('motion-safe:animate-pulse')
    })

    it('takes its size from className', () => {
        render(<Skeleton data-testid="skeleton" className="h-6 w-32" />)
        expect(screen.getByTestId('skeleton')).toHaveClass('h-6', 'w-32')
    })

    it('lets className override the default rounding', () => {
        render(<Skeleton data-testid="skeleton" className="rounded-xl" />)
        const skeleton = screen.getByTestId('skeleton')
        expect(skeleton).toHaveClass('rounded-xl')
        expect(skeleton).not.toHaveClass('rounded-md')
    })
})
