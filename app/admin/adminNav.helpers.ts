export type AdminNavLink = {
    href: string
    label: string
    matchesExactly?: boolean
}

export type AdminNavMenu = {
    label: string
    links: AdminNavLink[]
}

const LEAGUE_ADMIN_FPL_LINKS: AdminNavLink[] = [
    { href: '/admin', label: 'Dashboard', matchesExactly: true },
    { href: '/admin/users', label: 'Users' },
    { href: '/admin/league', label: 'League' },
    { href: '/admin/sidelined', label: 'Sidelined' },
]

const SITE_ADMIN_FPL_LINKS: AdminNavLink[] = [
    { href: '/admin/sync', label: 'Sync' },
    { href: '/admin/transfers', label: 'Transfers' },
    { href: '/admin/api-usage', label: 'API Info' },
]

const SURVIVOR_LINKS: AdminNavLink[] = [
    { href: '/admin/survivor', label: 'Survivor' },
    { href: '/admin/survivor/leagues', label: 'Survivor Leagues' },
    { href: '/admin/survivor/challenges', label: 'Challenge Library' },
]

export function getAdminNavMenus(isSiteAdmin: boolean): AdminNavMenu[] {
    if (!isSiteAdmin) {
        return [{ label: 'FPL', links: LEAGUE_ADMIN_FPL_LINKS }]
    }
    return [
        { label: 'FPL', links: [...LEAGUE_ADMIN_FPL_LINKS, ...SITE_ADMIN_FPL_LINKS] },
        { label: 'Survivor', links: SURVIVOR_LINKS },
    ]
}

function linkMatchesPath(link: AdminNavLink, pathname: string) {
    if (pathname === link.href) return true
    if (link.matchesExactly) return false
    return pathname.startsWith(`${link.href}/`)
}

export function getActiveLinkHref(menu: AdminNavMenu, pathname: string): string | null {
    const matchingLinks = menu.links.filter(link => linkMatchesPath(link, pathname))
    if (matchingLinks.length === 0) return null

    const mostSpecificLink = matchingLinks.reduce((best, link) =>
        link.href.length > best.href.length ? link : best,
    )
    return mostSpecificLink.href
}

export function isMenuActive(menu: AdminNavMenu, pathname: string): boolean {
    return getActiveLinkHref(menu, pathname) !== null
}
