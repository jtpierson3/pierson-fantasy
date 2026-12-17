import { render, screen } from '@testing-library/react'
import { Card } from './Card'

describe('Card', () => {
    it('renders its children', () => {
        render(<Card>Season stats</Card>)
        expect(screen.getByText('Season stats')).toBeInTheDocument()
    })

    it('renders a div by default', () => {
        render(<Card>Content</Card>)
        expect(screen.getByText('Content').tagName).toBe('DIV')
    })

    it('renders a section when as="section"', () => {
        render(<Card as="section" aria-label="Season stats">Content</Card>)
        expect(screen.getByRole('region', { name: 'Season stats' })).toBeInTheDocument()
    })

    it('renders a list item when as="li"', () => {
        render(
            <ul>
                <Card as="li">Row</Card>
            </ul>
        )
        expect(screen.getByRole('listitem')).toHaveTextContent('Row')
    })

    it('uses md padding by default', () => {
        render(<Card>Content</Card>)
        expect(screen.getByText('Content')).toHaveClass('p-4')
    })

    it('applies the danger tone', () => {
        render(<Card tone="danger">Danger</Card>)
        render(<Card>Plain</Card>)
        expect(screen.getByText('Danger').className).toMatch(/danger/)
        expect(screen.getByText('Plain').className).not.toMatch(/danger/)
    })

    it.each([
        ['none', 'p-0'],
        ['md', 'p-4'],
        ['lg', 'p-6'],
    ] as const)('applies the %s padding', (padding, expectedClass) => {
        render(<Card padding={padding}>Content</Card>)
        expect(screen.getByText('Content')).toHaveClass(expectedClass)
    })

    it('lets className override conflicting padding classes', () => {
        render(<Card padding="md" className="p-8">Content</Card>)
        const card = screen.getByText('Content')
        expect(card).toHaveClass('p-8')
        expect(card).not.toHaveClass('p-4')
    })

    it('passes extra props through', () => {
        render(<Card data-testid="season-card" id="season-1">Content</Card>)
        const card = screen.getByTestId('season-card')
        expect(card).toHaveAttribute('id', 'season-1')
    })
})
