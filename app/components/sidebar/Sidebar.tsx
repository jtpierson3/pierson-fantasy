'use client'

import { usePathname } from 'next/navigation'
import { UserButton } from '@clerk/nextjs'
import { SidebarLink } from './SidebarLink'
import { SidebarSection } from './SidebarSection'
import {
    FOOTBALL_NAVIGATION,
    SURVIVOR_NAVIGATION,
    PROFILE_NAVIGATION,
    type SidebarNavigationItem,
} from './SidebarNavigation'
import styles from './Sidebar.module.css'

type SidebarProps = {
    hasFootball: boolean
    hasSurvivor: boolean
}

export default function Sidebar({hasFootball, hasSurvivor }: SidebarProps) {
    const pathname = usePathname()

    const renderLink = ( item: SidebarNavigationItem ) => (
        <SidebarLink key={item.href} {...item} isActive={pathname === item.href} />
    )

    return (
        <aside className={styles.sidebar}>
            { /* Logo */ }
            <div className={styles.logoBar}>
                <div className={styles.logoRow}>
                    <div className={styles.logoMark}>
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5"/>
                            <path d="M5 8 L8 5 L1l 8 L8 1l Z" fill="currentColor"/>
                        </svg>
                    </div>
                    <span className={styles.brandName}>Pierson Fantasy</span>
                </div>
            </div>

            { /* Navigation */ }
            <nav className={styles.navigation}>
                {/* Football Section */}
                {hasFootball && (
                    <SidebarSection title="Football">
                        {FOOTBALL_NAVIGATION.map(renderLink)}
                    </SidebarSection>
                )}

                {hasSurvivor && (
                    <SidebarSection title="Survivor">
                        {SURVIVOR_NAVIGATION.map(renderLink)}
                    </SidebarSection>
                )}

                <SidebarSection title="Profile">
                    {PROFILE_NAVIGATION.map(renderLink)}
                </SidebarSection>
                
            </nav>


            { /* USER */ }
            <div className={styles.footer}>
                <div className={styles.footerRow}>
                    <UserButton />
                    <span className={styles.footerLabel}>Account</span>
                </div>
            </div>
        </aside>
    )
}
