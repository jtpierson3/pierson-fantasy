'use client'

import {
    createContext,
    useContext,
    useId,
    type ButtonHTMLAttributes,
    type HTMLAttributes,
    type KeyboardEvent,
    type ReactNode,
} from 'react'
import { classNames } from '@/lib/classNames'
import styles from './Tabs.module.css'

type TabsContextValue = {
    value: string
    onValueChange: (value: string) => void
    baseId: string
}

const TabsContext = createContext<TabsContextValue | null>(null)

function useTabsContext() {
    const context = useContext(TabsContext)
    if (!context) throw new Error('Tab, TabList and TabPanel must be used inside <Tabs>')
    return context
}

function getTabId(baseId: string, value: string) {
    return `${baseId}-tab-${value}`
}

function getPanelId(baseId: string, value: string) {
    return `${baseId}-panel-${value}`
}

type TabsProps = {
    value: string
    onValueChange: (value: string) => void
    children: ReactNode
}

export function Tabs({ value, onValueChange, children }: TabsProps) {
    const baseId = useId()
    return (
        <TabsContext.Provider value={{ value, onValueChange, baseId }}>
            {children}
        </TabsContext.Provider>
    )
}

export function TabList({ className, onKeyDown, ...props }: HTMLAttributes<HTMLDivElement>) {
    function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        onKeyDown?.(event)

        const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]'))
        const currentIndex = tabs.findIndex(tab => tab === event.target)
        if (currentIndex === -1) return

        let nextIndex: number
        switch (event.key) {
            case 'ArrowRight':
                nextIndex = (currentIndex + 1) % tabs.length
                break
            case 'ArrowLeft':
                nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
                break
            case 'Home':
                nextIndex = 0
                break
            case 'End':
                nextIndex = tabs.length - 1
                break
            default:
                return
        }

        event.preventDefault()
        tabs[nextIndex].focus()
        tabs[nextIndex].click()
    }

    return (
        <div
            role="tablist"
            className={classNames(styles.list, className)}
            onKeyDown={handleKeyDown}
            {...props}
        />
    )
}

type TabProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value'> & {
    value: string
}

export function Tab({ value, className, onClick, ...props }: TabProps) {
    const { value: selectedValue, onValueChange, baseId } = useTabsContext()
    const isSelected = value === selectedValue

    return (
        <button
            type="button"
            role="tab"
            id={getTabId(baseId, value)}
            aria-selected={isSelected}
            aria-controls={isSelected ? getPanelId(baseId, value) : undefined}
            tabIndex={isSelected ? 0 : -1}
            className={classNames(styles.tab, className)}
            onClick={event => {
                onClick?.(event)
                onValueChange(value)
            }}
            {...props}
        />
    )
}

type TabPanelProps = HTMLAttributes<HTMLDivElement> & {
    value: string
}

export function TabPanel({ value, className, ...props }: TabPanelProps) {
    const { value: selectedValue, baseId } = useTabsContext()
    if (value !== selectedValue) return null

    return (
        <div
            role="tabpanel"
            id={getPanelId(baseId, value)}
            aria-labelledby={getTabId(baseId, value)}
            tabIndex={0}
            className={classNames(styles.panel, className)}
            {...props}
        />
    )
}
