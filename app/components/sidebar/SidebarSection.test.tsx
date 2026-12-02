import { render, screen } from '@testing-library/react'
import { SidebarSection } from './SidebarSection'

describe('SidebarSection', () => {
    it('renders its title and children', () => {
        render(<SidebarSection title="Football"><a href="/x">Link</a></SidebarSection>)
        expect(screen.getByText('Football')).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Link' })).toBeInTheDocument()
    })
})
