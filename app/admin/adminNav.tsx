'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { UserButton } from '@clerk/nextjs'
import { DropdownMenu } from '@/app/components/ui/dropdown-menu/DropdownMenu'
import {
    getActiveLinkHref,
    getAdminNavMenus,
    isMenuActive,
} from '@/app/admin/adminNav.helpers'
import styles from './adminNav.module.css'

type Props = {
    isSiteAdmin: boolean
    username: string
}

export default function AdminNav({ isSiteAdmin, username }: Props) {
    const pathname = usePathname()
    const menus = getAdminNavMenus(isSiteAdmin)

    return (
        <div className="border-b border-line bg-surface-raised">
            <div className="mx-auto max-w-6xl px-6">
                <div className={styles.row}>
                    <div className="flex items-center gap-6">
                        <Link href="/admin" className="flex items-center gap-2">
                            <div className={styles.logo}>
                                <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                                    <path d="M8 1l1.5 4.5H14l-3.75 2.75 1.5 4.5L8 10l-3.75 2.75 1.5-4.5L2 5.5h4.5z" />
                                </svg>
                            </div>
                            <span className="text-sm font-medium text-content">Admin</span>
                        </Link>

                        <nav aria-label="Admin" className="flex items-center gap-1">
                            {menus.map(menu => {
                                const activeHref = getActiveLinkHref(menu, pathname)
                                return (
                                    <DropdownMenu
                                        key={menu.label}
                                        label={menu.label}
                                        isActive={isMenuActive(menu, pathname)}
                                    >
                                        {menu.links.map(link => (
                                            <Link
                                                key={link.href}
                                                href={link.href}
                                                aria-current={link.href === activeHref ? 'page' : undefined}
                                            >
                                                {link.label}
                                            </Link>
                                        ))}
                                    </DropdownMenu>
                                )
                            })}
                        </nav>
                    </div>

                    <div className="flex items-center gap-4">
                        <Link href="/dashboard" className={styles.backLink}>
                            Back to App
                        </Link>
                        <span className="text-xs text-content-muted">{username}</span>
                        <UserButton />
                    </div>
                </div>
            </div>
        </div>
    )
}
