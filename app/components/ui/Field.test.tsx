import { render, screen } from '@testing-library/react'
import { Field } from './Field'
import { TextInput } from './TextInput'
import { Select } from './Select'
import { TextArea } from './TextArea'

describe('Field', () => {
    it('connects the label to its control', () => {
        render(
            <Field label="Name">
                <TextInput />
            </Field>
        )
        expect(screen.getByLabelText('Name')).toBeInTheDocument()
    })

    it('renders the hint and links it to the label', () => {
        render(<Field label="Name" hint="As on your passport"><TextInput /></Field>)
        expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('As on your passport')
    })

    it('shows an error as an alert and describes the control with it', () => {
        render(<Field label="Name" error="Name is required"><TextInput /></Field>)
        expect(screen.getByRole('alert')).toHaveTextContent('Name is required')
        expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Name is required')
    })

    it('describes the control with both hint and error', () => {
        render(<Field label="Name" hint="Hint text" error="Error text"><TextInput /></Field>)
        expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Hint text Error text')
    })

    it('shows no alert when there is no error', () => {
        render(<Field label="Name"><TextInput /></Field>)
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('is marked invalid when its Field has an error', () => {
        render(<Field label="Name" error="Required"><TextInput /></Field>)
        expect(screen.getByLabelText('Name')).toHaveAttribute('aria-invalid', 'true')
    })

    it('Select is connected to its Field label, hint, and error', () => {
        render(
            <Field label="Player to drop" hint="Pick one" error="Required">
                <Select>
                    <option value="">Choose...</option>
                </Select>
            </Field>
        )
        const select = screen.getByLabelText('Player to drop')
        expect(select).toHaveAccessibleDescription('Pick one Required')
        expect(select).toHaveAttribute('aria-invalid', 'true')
    })

    it('TextArea is connected to its Field label, hint, and error', () => {
        render(
            <Field label="Notes" hint="Optional" error="Too long">
                <TextArea />
            </Field>
        )
        const textArea = screen.getByLabelText('Notes')
        expect(textArea).toHaveAccessibleDescription('Optional Too long')
        expect(textArea).toHaveAttribute('aria-invalid', 'true')
    })
})
