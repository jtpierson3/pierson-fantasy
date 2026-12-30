import { auth } from '@clerk/nextjs/server'
import { notFound } from 'next/navigation'
import LeagueSettings from '@/app/admin/league/LeagueSettings'
import { prisma } from '@/lib/prisma'

const leagueInclude = {
    members: { include: { user: true } },
    teams: { include: { user: true } },
}

export default async function LeagueSettingsContainer() {
    const { userId } = await auth()
    if (!userId) notFound()

    const currentUser = await prisma.user.findUnique({
        where: { clerkId: userId },
        include: { leagues: true },
    })
    if (!currentUser) notFound()

    const isLeagueAdmin = currentUser.leagues.some(member => member.isAdmin)
    if (!currentUser.isSiteAdmin && !isLeagueAdmin) notFound()

    const adminLeagues = await prisma.fantasyLeague.findMany({
        where: { members: { some: { userId: currentUser.id, isAdmin: true } } },
        include: leagueInclude,
        orderBy: { createdAt: 'desc' },
    })

    // Site admins see all leagues
    const allLeagues = currentUser.isSiteAdmin
        ? await prisma.fantasyLeague.findMany({ include: leagueInclude, orderBy: { createdAt: 'desc' } })
        : []

    // All site users, for adding to a league
    const allUsers = await prisma.user.findMany({ orderBy: { username: 'asc' } })

    return (
        <LeagueSettings
            adminLeagues={adminLeagues}
            allLeagues={allLeagues}
            allUsers={allUsers}
            currentUserId={currentUser.id}
            isSiteAdmin={currentUser.isSiteAdmin}
        />
    )
}
