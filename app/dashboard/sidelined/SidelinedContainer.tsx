import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { COMPETITIONS } from '@/lib/sportmonksConstants'
import { groupSidelinedByTeam, toSidelinedPlayerView } from '@/lib/sidelinedView'
import SidelinedView from './SidelinedView'

export default async function SidelinedContainer() {
    const { userId } = await auth()
    if (!userId) redirect('/sign-in')

    const user = await prisma.user.findUnique({ where: { clerkId: userId } })
    if (!user) redirect('/sign-in')

    const myTeam = await prisma.fantasyTeam.findFirst({
        where: { userId: user.id },
        include: { players: { select: { playerId: true } } }
    })

    const myPlayerIds = myTeam?.players.map(p => p.playerId) ?? []

    const mySidelined = await prisma.sidelined.findMany({
        where: { playerId: { in: myPlayerIds }, completed: false },
        include: { player: { include: { team: true } } },
        orderBy: { startDate: 'desc' }
    })

    const allTeams = await prisma.team.findMany({
        where: { leagueId: COMPETITIONS.premier_league.leagueId },
        orderBy: { name: 'asc' }
    })

    const allSidelined = await prisma.sidelined.findMany({
        where: {
            completed: false,
            player: { teamId: { in: allTeams.map(t => t.id) } }
        },
        include: { player: true },
        orderBy: { startDate: 'desc' }
    })

    return (
        <SidelinedView
            mySidelined={mySidelined.map(row => ({
                ...toSidelinedPlayerView(row),
                teamName: row.player.team?.name ?? null,
            }))}
            sidelinedByTeam={groupSidelinedByTeam(allTeams, allSidelined)}
        />
    )
}
