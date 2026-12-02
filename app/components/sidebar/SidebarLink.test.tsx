import { render, screen } from '@testing-library/react'
import { SidebarLink } from './SidebarLink'

describe('SidebarLink', () => {
    it ('links to its href with its label', () => {
        render(<SidebarLink href="/dashboard" label="Dashboard" icon={null} isActive={false} />)
        expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/dashboard')
    })

    it('marks the current page when active', () => {
        render(<SidebarLink href="/dashboard" label="Dashboard" icon={null} isActive />)
        expect(screen.getByRole('link')).toHaveAttribute('aria-current', 'page')
    })

    it('does not mark the current page when inactive', () => {
        render(<SidebarLink href="/dashboard" label="Dashboard" icon={null} isActive={false} />)
        expect(screen.getByRole('link')).not.toHaveAttribute('aria-current', 'page')
    })
})
