import { getActiveLinkHref, getAdminNavMenus, isMenuActive } from './adminNav.helpers'

function getMenu(isSiteAdmin: boolean, label: string) {
    const menu = getAdminNavMenus(isSiteAdmin).find(candidate => candidate.label === label)
    if (!menu) throw new Error(`No "${label}" menu for isSiteAdmin=${isSiteAdmin}`)
    return menu
}

function getLabels(isSiteAdmin: boolean, menuLabel: string) {
    return getMenu(isSiteAdmin, menuLabel).links.map(link => link.label)
}

describe('getAdminNavMenus', () => {
    it('gives a league admin only the FPL menu', () => {
        expect(getAdminNavMenus(false).map(menu => menu.label)).toEqual(['FPL'])
    })

    it('gives a league admin Dashboard, Users, League, and Sidelined', () => {
        expect(getLabels(false, 'FPL')).toEqual(['Dashboard', 'Users', 'League', 'Sidelined'])
    })

    it('points Dashboard at /admin', () => {
        const dashboard = getMenu(false, 'FPL').links.find(link => link.label === 'Dashboard')
        expect(dashboard?.href).toBe('/admin')
    })

    it('gives a site admin the FPL and Survivor menus', () => {
        expect(getAdminNavMenus(true).map(menu => menu.label)).toEqual(['FPL', 'Survivor'])
    })

    it('adds Sync, Transfers, and API Info to the FPL menu for a site admin', () => {
        expect(getLabels(true, 'FPL')).toEqual([
            ...getLabels(false, 'FPL'),
            'Sync',
            'Transfers',
            'API Info',
        ])
    })

    it('gives a site admin the three Survivor Links', () => {
        expect(getLabels(true, 'Survivor')).toEqual([
            'Survivor',
            'Survivor Leagues',
            'Challenge Library',
        ])
    })

    it('gives every link in a menu its own href', () => {
        for (const isSiteAdmin of [false, true]) {
            for (const menu of getAdminNavMenus(isSiteAdmin)) {
                const hrefs = menu.links.map(link => link.href)
                expect(new Set(hrefs).size).toBe(hrefs.length)
            }
        }
    })
})

describe('getActiveLinkHref', () => {
    const fplMenu = getMenu(true, 'FPL')
    const survivorMenu = getMenu(true, 'Survivor')

    it('matches a link on its own path', () => {
        expect(getActiveLinkHref(fplMenu, '/admin/users')).toBe('/admin/users')
    })

    it('matches a link on a deeper path beneath it', () => {
        expect(getActiveLinkHref(fplMenu, '/admin/league/abc123')).toBe('/admin/league')
    })

    it('does not match a different path that only starts with the same text', () => {
        expect(getActiveLinkHref(fplMenu, '/admin/users-old')).toBeNull()
    })

    it('matches Dashboard only on /admin itself', () => {
        expect(getActiveLinkHref(fplMenu, '/admin')).toBe('/admin')
    })

    it('does not match Dashboard on another admin page', () => {
        expect(getActiveLinkHref(fplMenu, '/admin/users')).not.toBe('/admin')
    })

    it('prefers the most specific link when two match', () => {
        expect(getActiveLinkHref(survivorMenu, '/admin/survivor/seasons/5')).toBe('/admin/survivor')
    })

    it('returns null when no link in the menu matches', () => {
        expect(getActiveLinkHref(survivorMenu, '/admin/users')).toBeNull()
    })
})

describe('isMenuActive', () => {
    it('is active when one of its links matches the path', () => {
        expect(isMenuActive(getMenu(true, 'FPL'), '/admin/sync')).toBe(true)
    })

    it('is inactive when none of its links match the path', () => {
        expect(isMenuActive(getMenu(true, 'Survivor'), '/admin/sync')).toBe(false)
    })

    it('is active on a Survivor page that has no link of its own', () => {
        expect(isMenuActive(getMenu(true, 'Survivor'), '/admin/survivor/seasons/5')).toBe(true)
    })
})
