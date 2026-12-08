import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { vi } from 'vitest'
import { Select } from './Select'

describe('Select', () => {
    it('renders its options', () => {
        render(
            <Select aria-label="Player">
                <option value="a">Alice</option>
                <option value="b">Bob</option>
            </Select>
        )
        expect(screen.getByRole('option', { name: 'Alice' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'Bob' })).toBeInTheDocument()
    })

    it('calls onChange with the chosen value', async () => {
        const onChange = vi.fn()
        render(
            <Select aria-label="Player" onChange={onChange}>
                <option value="a">Alice</option>
                <option value="b">Bob</option>
            </Select>
        )
        await userEvent.selectOptions(screen.getByLabelText('Player'), 'b')
        expect(onChange).toHaveBeenCalledTimes(1)
        expect(screen.getByLabelText('Player')).toHaveValue('b')
    })

    it('is not marked invalid by default', () => {
        render(<Select aria-label="Player" />)
        expect(screen.getByLabelText('Player')).not.toHaveAttribute('aria-invalid')
    })

    it('can be marked invalid on its own with no Field', () => {
        render(<Select aria-label="Player" invalid />)
        expect(screen.getByLabelText('Player')).toHaveAttribute('aria-invalid', 'true')
    })

    it('can be disabled', () => {
        render(<Select aria-label="Player" disabled />)
        expect(screen.getByLabelText('Player')).toBeDisabled()
    })

    it('merges a caller className', () => {
        render(<Select aria-label="Player" className="w-full" />)
        expect(screen.getByLabelText('Player')).toHaveClass('w-full')
    })
})
