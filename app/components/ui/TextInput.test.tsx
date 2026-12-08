import { render, screen } from '@testing-library/react'
import { TextInput } from './TextInput'

describe('TextInput', () => {
    it('is not marked invalid by default', () => {
        render(<TextInput aria-label="Name" />)
        expect(screen.getByLabelText('Name')).not.toHaveAttribute('aria-invalid')
    })

    it('can be marked invalid on its own, with no Field', () => {
        render(<TextInput aria-label="Name" invalid />)
        expect(screen.getByLabelText('Name')).toHaveAttribute('aria-invalid', 'true')
    })

    it('can be disabled', () => {
        render(<TextInput aria-label="Name" disabled />)
        expect(screen.getByLabelText('Name')).toBeDisabled()
    })

    it('defaults to type text', () => {
        render(<TextInput aria-label="Name" />)
        expect(screen.getByLabelText('Name')).toHaveAttribute('type', 'text')
    })

    it('passes other types through', () => {
        render(<TextInput aria-label="Age" type="number" />)
        expect(screen.getByLabelText('Age')).toHaveAttribute('type', 'number')
    })

    it('merges a caller className', () => {
        render(<TextInput aria-label="Name" className="w-full" />)
        expect(screen.getByLabelText('Name')).toHaveClass('w-full')
    })
})
