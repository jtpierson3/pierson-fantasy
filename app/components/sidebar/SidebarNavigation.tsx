import type { ReactNode } from 'react'

export type SidebarNavigationItem = {
    href: string
    label: string
    icon: ReactNode
}

export const FOOTBALL_NAVIGATION: SidebarNavigationItem[] = [
    {
        href: '/dashboard',
        label: 'Dashboard (In Progress)',
        icon: (
            <svg width="16" height="16" viewBox='0 0 16 16' fill="currentColor">
                <rect x='1' y='1' width='6' height='6' rx='1' />
                <rect x='9' y='1' width='6' height='6' rx='1' />
                <rect x='1' y='9' width='6' height='6' rx='1' />
                <rect x='9' y='9' width='6' height='6' rx='1' />
            </svg>
        ),
    },
        { href: '/dashboard/league',
        label: "League (Beta)",
        icon: (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 1l1.5 4.5H14l-3.75 2.75 1.5 4.5L8 10l-3.75 2.75 1.5-4.5L2 5.5h4.5z" />
            </svg>
        ),
    },
    {
        href: '/dashboard/my-team',
        label: 'My Team',
        icon: (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <circle cx="8" cy="5" r="3"/>
                <path d="M2 14c0-3.314 2.686-6 6-6s6 2.686 6 6" />
            </svg>
        ),
    },
    {
        href: '/dashboard/players',
        label: 'Players',
        icon: (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <circle cx="5" cy="5" r="2.5"/>
                <circle cx="11" cy="5" r="2.5"/>
                <path d="M1 13c0-2.21 1.79-4 4-4s4 1.79 4 4" />
                <path d="M1 13c0-2.21 1.79-4 4-4s4 1.79 4 4" />
            </svg>
        ),
    },
]

export const SURVIVOR_NAVIGATION: SidebarNavigationItem[] = [
    {
        href: '/dashboard/survivor',
        label: 'Survivor',
        icon: (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 1l1.5 4.5H14l-3.75 2.75 1.5 4.5L8 10l-3.75 2.75 1.5-4.5L2 5.5h4..5z"/>
            </svg>
        )
    },
    {
        href: '/survivor/seasons',
        label: 'Seasons',
        icon: (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <rect x="1" y="3" width="14" height="11" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M1 7h14" stroke="currentColor" strokeWidth="1" />
                <path d="M5 1v4Mv11 1v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
        )
    },
    {
        href: '/survivor/players',
        label: 'Players',
        icon: (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <circle cx="6" cy="4" r="2.5" />
                <path d="M1 13c0-2.76 2.24-5 5-5s5 2.24 5 5" />
                <circle cx="11.5" cy="5" r="2" />
                <path d="M11.5 9c1.93 0 3.5 1.57 3.5 3.5" />
            </svg>
        )
    }
]

export const PROFILE_NAVIGATION: SidebarNavigationItem[] = [
    {
        href: '/dashboard/profile',
        label: 'Preferences',
        icon: (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path
                    d="M2 4.25h12M2 11.75h12"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                />
                <circle cx="10" cy="4.25" r="2" />
                <circle cx="6" cy="11.75" r="2" />
            </svg>
        ),
    },
]