import Link from 'next/link'
import type { ReactNode } from 'react'
import styles from './Sidebar.module.css'

type SidebarLinkProps = {
    href: string
    label: string
    icon: ReactNode
    isActive: boolean
}

export function SidebarLink({ href, label, icon, isActive }: SidebarLinkProps) {
    return (
        <Link
            href={href}
            aria-current={isActive ? 'page' : undefined}
            className={styles.link}
        >
            {icon}
            {label}
        </Link>
    )
}
