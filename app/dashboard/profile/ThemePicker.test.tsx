import { render, screen } from '@testing-library/react'
import { ThemePicker } from './ThemePicker'

describe('ThemePicker', () => {
    it('offers light, dark, and system as radio options', () => {
        render(<ThemePicker savedTheme="system" />)

        expect(screen.getByRole('group', { name: 'Theme' })).toBeInTheDocument()
        expect(screen.getAllByRole('radio')).toHaveLength(3)
        expect(screen.getByRole('radio', { name: 'Light' })).toBeInTheDocument()
        expect(screen.getByRole('radio', { name: 'Dark' })).toBeInTheDocument()
        expect(screen.getByRole('radio', { name: 'System' })).toBeInTheDocument()
    })

    it('starts with the saved theme selected', () => {
        render(<ThemePicker savedTheme="dark" />)

        expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked()
        expect(screen.getByRole('radio', { name: 'Light' })).not.toBeChecked()
    })
})
