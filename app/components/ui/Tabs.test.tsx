import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { vi } from 'vitest'
import { Tabs, TabList, Tab, TabPanel } from './Tabs'

function TabsExample({ value, onValueChange }: { value: string; onValueChange: (value: string) => void }) {
    return (
        <Tabs value={value} onValueChange={onValueChange}>
            <TabList aria-label="Team views">
                <Tab value="lineup">Lineup</Tab>
                <Tab value="stats">Stats</Tab>
                <Tab value="waivers">Waivers</Tab>
            </TabList>
            <TabPanel value="lineup">Lineup content</TabPanel>
            <TabPanel value="stats">Stats content</TabPanel>
            <TabPanel value="waivers">Waivers content</TabPanel>
        </Tabs>
    )
}

function StatefulTabs({ initialValue = 'lineup' }: { initialValue?: string }) {
    const [value, setValue] = useState(initialValue)
    return <TabsExample value={value} onValueChange={setValue} />
}

describe('Tabs', () => {
    it('exposes a tablist with one tab per Tab', () => {
        render(<StatefulTabs />)
        expect(screen.getByRole('tablist', { name: 'Team views' })).toBeInTheDocument()
        expect(screen.getAllByRole('tab')).toHaveLength(3)
    })

    it('marks only the tab matching value as selected', () => {
        render(<StatefulTabs initialValue="stats" />)
        expect(screen.getByRole('tab', { name: 'Lineup' })).toHaveAttribute('aria-selected', 'false')
        expect(screen.getByRole('tab', { name: 'Stats' })).toHaveAttribute('aria-selected', 'true')
        expect(screen.getByRole('tab', { name: 'Waivers' })).toHaveAttribute('aria-selected', 'false')
    })

    it('shows only the active panel', () => {
        render(<StatefulTabs />)
        expect(screen.getByRole('tabpanel')).toHaveTextContent('Lineup content')
        expect(screen.queryByText('Stats content')).not.toBeInTheDocument()
        expect(screen.queryByText('Waivers content')).not.toBeInTheDocument()
    })

    it('switches panels when a tab is clicked', async () => {
        const user = userEvent.setup()
        render(<StatefulTabs />)

        await user.click(screen.getByRole('tab', { name: 'Stats' }))

        expect(screen.getByRole('tabpanel')).toHaveTextContent('Stats content')
        expect(screen.queryByText('Lineup content')).not.toBeInTheDocument()
    })

    it('calls onValueChange with the clicked tab value', async () => {
        const user = userEvent.setup()
        const onValueChange = vi.fn()
        render(<TabsExample value="lineup" onValueChange={onValueChange} />)

        await user.click(screen.getByRole('tab', { name: 'Stats' }))

        expect(onValueChange).toHaveBeenCalledWith('stats')
    })

    it('does not change the selection by itself', async () => {
        const user = userEvent.setup()
        render(<TabsExample value="lineup" onValueChange={() => {}} />)

        await user.click(screen.getByRole('tab', { name: 'Stats' }))

        expect(screen.getByRole('tab', { name: 'Lineup' })).toHaveAttribute('aria-selected', 'true')
        expect(screen.getByRole('tabpanel')).toHaveTextContent('Lineup content')
    })

    it('links the active tab and its panel to each other', () => {
        render(<StatefulTabs />)
        const tab = screen.getByRole('tab', { name: 'Lineup' })
        const panel = screen.getByRole('tabpanel', { name: 'Lineup' })

        expect(panel.id).not.toBe('')
        expect(tab).toHaveAttribute('aria-controls', panel.id)
        expect(panel).toHaveAttribute('aria-labelledby', tab.id)
    })

    it('only points the selected tab at a panel', () => {
        render(<StatefulTabs />)
        expect(screen.getByRole('tab', { name: 'Stats' })).not.toHaveAttribute('aria-controls')
        expect(screen.getByRole('tab', { name: 'Waivers' })).not.toHaveAttribute('aria-controls')
    })

    it('puts only the active tab in the tab order', () => {
        render(<StatefulTabs initialValue="stats" />)
        expect(screen.getByRole('tab', { name: 'Lineup' })).toHaveAttribute('tabindex', '-1')
        expect(screen.getByRole('tab', { name: 'Stats' })).toHaveAttribute('tabindex', '0')
        expect(screen.getByRole('tab', { name: 'Waivers' })).toHaveAttribute('tabindex', '-1')
    })

    it('makes the panel focusable', () => {
        render(<StatefulTabs />)
        expect(screen.getByRole('tabpanel')).toHaveAttribute('tabIndex', '0')
    })

    it('moves to the next tab with ArrowRight', async () => {
        const user = userEvent.setup()
        render(<StatefulTabs />)

        await user.tab()
        await user.keyboard('{ArrowRight}')

        const stats = screen.getByRole('tab', { name: 'Stats' })
        expect(stats).toHaveFocus()
        expect(stats).toHaveAttribute('aria-selected', 'true')
        expect(screen.getByRole('tabpanel')).toHaveTextContent('Stats content')
    })

    it('moves to the previous tab with ArrowLeft', async () => {
        const user = userEvent.setup()
        render(<StatefulTabs  initialValue="stats" />)

        await user.tab()
        await user.keyboard('{ArrowLeft}')

        const lineup = screen.getByRole('tab', { name: 'Lineup' })
        expect(lineup).toHaveFocus()
        expect(lineup).toHaveAttribute('aria-selected', 'true')
    })

    it('wraps from the last tab to the first with ArrowRight', async () => {
        const user = userEvent.setup()
        render(<StatefulTabs initialValue="waivers" />)

        await user.tab()
        await user.keyboard('{ArrowRight}')

        expect(screen.getByRole('tab', { name: 'Lineup' })).toHaveFocus()
        expect(screen.getByRole('tab', { name: 'Lineup' })).toHaveAttribute('aria-selected', 'true')
    })

    it('wraps from the first tab to the last with ArrowLeft', async () => {
        const user = userEvent.setup()
        render(<StatefulTabs />)

        await user.tab()
        await user.keyboard('{ArrowLeft}')

        expect(screen.getByRole('tab', { name: 'Waivers' })).toHaveFocus()
        expect(screen.getByRole('tab', { name: 'Waivers' })).toHaveAttribute('aria-selected', 'true')
    })

    it('jumps to the first tab with Home', async () => {
        const user = userEvent.setup()
        render(<StatefulTabs initialValue="waivers" />)

        await user.tab()
        await user.keyboard('{Home}')

        expect(screen.getByRole('tab', { name: 'Lineup' })).toHaveFocus()
        expect(screen.getByRole('tab', { name: 'Lineup' })).toHaveAttribute('aria-selected', 'true')
    })

    it('jumps to the last tab with End', async () => {
        const user = userEvent.setup()
        render(<StatefulTabs />)

        await user.tab()
        await user.keyboard('{End}')

        expect(screen.getByRole('tab', { name: 'Waivers' })).toHaveFocus()
        expect(screen.getByRole('tab', { name: 'Waivers' })).toHaveAttribute('aria-selected', 'true')
    })

    it('moves focus from the active tab into the panel with Tab', async () => {
        const user = userEvent.setup()
        render(<StatefulTabs />)

        await user.tab()
        expect(screen.getByRole('tab', { name: 'Lineup' })).toHaveFocus()

        await user.tab()
        expect(screen.getByRole('tabpanel')).toHaveFocus()
    })
})
