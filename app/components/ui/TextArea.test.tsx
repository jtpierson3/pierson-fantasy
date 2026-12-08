import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { vi } from 'vitest'
import { TextArea } from './TextArea'

describe('TextArea', () => {
    it('calls onChange as the user types', async () => {
        const onChange = vi.fn()
        render(<TextArea aria-label="Notes" onChange={onChange} />)
        await userEvent.type(screen.getByLabelText('Notes'), 'hi')
        expect(onChange).toHaveBeenCalledTimes(2)
        expect(screen.getByLabelText('Notes')).toHaveValue('hi')
    })

    it('is not marked invalid by default', () => {
        render(<TextArea aria-label="Notes" />)
        expect(screen.getByLabelText('Notes')).not.toHaveAttribute('aria-invalid')
    })

    it('can be marked invalid on its own, with no Field', () => {
        render(<TextArea aria-label="Notes" invalid />)
        expect(screen.getByLabelText('Notes')).toHaveAttribute('aria-invalid', 'true')
    })

    it('can be disabled', () => {
        render(<TextArea aria-label="Notes" disabled />)
        expect(screen.getByLabelText('Notes')).toBeDisabled()
    })

    it('merges a caller className', () => {
        render(<TextArea aria-label="Notes" className="w-full" />)
        expect(screen.getByLabelText('Notes')).toHaveClass('w-full')
    })
})
