import { render, screen } from '@testing-library/react'
import { ColorFill } from './ColorFill'

describe('ColorFill', () => {
    it('renders its children in a span by default', () => {
        render(<ColorFill color="#336699">Wolves</ColorFill>)
        expect(screen.getByText('Wolves').tagName).toBe('SPAN')
    })

    it('sets the --c variable from the color', () => {
        render(<ColorFill color="#336699">Wolves</ColorFill>)
        expect(screen.getByText('Wolves').style.getPropertyValue('--c')).toBe('#336699')
    })

    it('picks light text on a dark color', () => {
        render(<ColorFill color="#000000">Dark</ColorFill>)
        expect(screen.getByText('Dark')).toHaveAttribute('data-contrast', 'light')
    })

    it('picks dark text on a light color', () => {
        render(<ColorFill color="#FFFFFF">Light</ColorFill>)
        expect(screen.getByText('Light')).toHaveAttribute('data-contrast', 'dark')
    })

    it('leaves text color alone when tinted', () => {
        render(<ColorFill color="#000000" tint>Tinted</ColorFill>)
        const element = screen.getByText('Tinted')
        expect(element.style.getPropertyValue('--c')).toBe('#000000')
        expect(element).not.toHaveAttribute('data-contrast')
    })

    it.each([null, undefined, 'not-a-color', '336699'])(
        'sets no contrast for %s',
        color => {
            render(<ColorFill color={color}>Missing</ColorFill>)
            expect(screen.getByText('Missing').style.getPropertyValue('--c')).toBe('')
        }
    )

    it('sets no --c variable for an invalid color even when tintetd', () => {
        render(<ColorFill color="not-a-color" tint>Missing</ColorFill>)
        expect(screen.getByText('Missing').style.getPropertyValue('--c')).toBe('')
    })

    it('sets no --c variable when there is no color', () => {
        render(<ColorFill color={null}>Missing</ColorFill>)
        expect(screen.getByText('Missing').style.getPropertyValue('--c')).toBe('')
    })

    it('renders as another element and merges className', () => {
        render(<ColorFill as="div" color="#336699" className="rounded-full">Box</ColorFill>)
        const element = screen.getByText('Box')
        expect(element.tagName).toBe('DIV')
        expect(element).toHaveClass('rounded-full')
    })

    it('passes extra props through', () => {
        render(<ColorFill color="#336699" title="Wolves tribe">Wolves</ColorFill>)
        expect(screen.getByText('Wolves')).toHaveAttribute('title', 'Wolves tribe')
    })
})
