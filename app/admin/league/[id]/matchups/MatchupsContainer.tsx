import { auth } from '@clerk/nextjs/server'
import { notFound } from 'next/navigation'
import MatchupManager from '@/app/admin/league/[id]/matchups/MatchupManager'
import { prisma } from '@/lib/prisma'

export default async function MatchupsContainer({ leagueId }: { leagueId: string }) {
    const { userId } = await auth()
    if (!userId) notFound()

    const currentUser = await prisma.user.findUnique({
        where: { clerkId: userId },
        include: { leagues: true },
    })
    if (!currentUser) notFound()

    const isLeagueAdmin = currentUser.leagues.some(
        member => member.fantasyLeagueId === leagueId && member.isAdmin
    )
    if (!currentUser.isSiteAdmin && !isLeagueAdmin) notFound()

    const league = await prisma.fantasyLeague.findUnique({
        where: { id: leagueId },
        include: {
            gameweeks: {
                include: {
                    matchups: {
                        include: {
                            homeTeam: { include: { user: true } },
                            awayTeam: { include: { user: true } },
                        },
                    },
                },
                orderBy: { gameweekNumber: 'asc' },
            },
        },
    })
    if (!league) notFound()

    return <MatchupManager league={league} isSiteAdmin={currentUser.isSiteAdmin} />
}
