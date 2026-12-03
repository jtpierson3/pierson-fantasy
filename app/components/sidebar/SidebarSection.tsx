import type { ReactNode } from 'react'
import styles from './Sidebar.module.css'

type SidebarSectionProps = {
    title: string
    children: ReactNode
}

export function SidebarSection({ title, children }: SidebarSectionProps) {
    return (
        <div className={styles.section}>
            <p className={styles.sectionHeading}>{title}</p>
            {children}
        </div>
    )
}
