import { redirect } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import MyTeamTabs from '@/app/dashboard/my-team/my-team-tabs/MyTeamTabs'
import MyTeamEmpty from '@/app/dashboard/my-team/my-team-empty/MyTeamEmpty'
import { computeGameweekLockTimes, selectTargetGameweek } from '@/lib/gameweekSelection'
import { getActiveSidelinedForPlayers } from '@/lib/playerSidelined'
import { getWaiverPriorityOrder } from '@/lib/waiverPriorityOrder'
import {
    applySnapshotToRoster,
    buildBidStatuses,
    buildClaimStatuses,
    buildSidelinedLookup,
    computeAvailableFunds,
    getFixtureQueryWindow,
} from '@/lib/myTeamView'

export default async function MyTeamContainer() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const user = await prisma.user.findUnique({
    where: {clerkId: userId},
  })

  if (!user) redirect('/sign-in')

  const fantasyTeam = await prisma.fantasyTeam.findFirst({
    where: { userId: user.id },
    include: {
      players: {
        include: {
          player: {
            include: { team: true }
          }
        },
        orderBy: {slotOrder: 'asc'}
      },
      fantasyLeague: true
    }
  })

  if (!fantasyTeam) {
    return <MyTeamEmpty />
  }

  const leagueId = fantasyTeam.fantasyLeagueId
  const rosterPlayerIds = fantasyTeam.players.map(p => p.playerId)

  const [leagueTeams, sidelinedMap, myClaimsRaw, myBidsRaw, allGameweeks, lastSnapshot] = await Promise.all([
    prisma.fantasyTeam.findMany({
      where: { fantasyLeagueId: leagueId },
      select: { id: true, totalLeaguePoints: true, totalFantasyPoints: true, draftPosition: true },
    }),
    getActiveSidelinedForPlayers(rosterPlayerIds),
    prisma.waiverClaim.findMany({
      where: { fantasyTeamId: fantasyTeam.id, status: 'pending' },
      include: { playerToAdd: { include: { team: true } }, playerToDrop: true },
      orderBy: { rank: 'asc' },
    }),
    prisma.transferBid.findMany({
      where: { fantasyTeamId: fantasyTeam.id, status: 'pending' },
      include: { player: { include: { team: true } } },
      orderBy: { submittedAt: 'desc' },
    }),
    prisma.fantasyGameweek.findMany({
      where: { fantasyLeagueId: leagueId },
      orderBy: { gameweekNumber: 'asc' },
    }),
    prisma.gameweekLineup.findFirst({
      where: { fantasyTeamId: fantasyTeam.id },
      include: { players: true },
      orderBy: { lockedAt: 'desc' },
    }),
  ])

  const waiverOrder = getWaiverPriorityOrder(leagueTeams)

  const contestedPlayerIds = [
    ...new Set([
      ...myClaimsRaw.map(c => c.playerToAddId),
      ...myBidsRaw.map(b => b.playerId),
    ])
  ]
  const fixtureWindow = getFixtureQueryWindow(allGameweeks)

  const [leagueClaims, leagueBidsRaw, fixtureKickoffs] = await Promise.all([
    contestedPlayerIds.length === 0
      ? Promise.resolve([])
      : prisma.waiverClaim.findMany({
          where: {
            playerToAddId: { in: contestedPlayerIds },
            status: 'pending',
            fantasyTeam: { fantasyLeagueId: leagueId },
            NOT: { fantasyTeamId: fantasyTeam.id },
          },
          select: { playerToAddId: true, fantasyTeamId: true },
      }),
    contestedPlayerIds.length === 0
      ? Promise.resolve([])
      : prisma.transferBid.findMany({
          where: {
            playerId: { in: contestedPlayerIds },
            status: 'pending',
            fantasyTeam: { fantasyLeagueId: leagueId },
          },
          orderBy: { amount: 'desc' },
          select: { playerId: true, amount: true, fantasyTeamId: true, fantasyTeam: { select: { name: true } } },
      }),
    fixtureWindow
      ? prisma.fixture.findMany({
            where: {
                competition: { in: fixtureWindow.fixtureKeys },
                kickoff: { gte: fixtureWindow.rangeStart, lte: fixtureWindow.rangeEnd },
            },
            select: { kickoff: true, competition: true },
        })
      : Promise.resolve([]),
  ])

  const leagueBids = leagueBidsRaw.map(b => ({
    playerId: b.playerId,
    amount: b.amount,
    fantasyTeamId: b.fantasyTeamId,
    fantasyTeamName: b.fantasyTeam.name,
  }))

  const gameweeksWithLockInfo = computeGameweekLockTimes(allGameweeks, fixtureKickoffs)
  const targetGameweekInfo = selectTargetGameweek(gameweeksWithLockInfo, new Date())
  const targetGameweek = targetGameweekInfo
    ? allGameweeks.find(gw => gw.id === targetGameweekInfo.id) ?? null
    : null
  const targetGameweekLockTime = targetGameweekInfo?.lockTime ?? null

  return (
    <MyTeamTabs
        fantasyTeam={applySnapshotToRoster(fantasyTeam, lastSnapshot)}
        myClaims={buildClaimStatuses({
            myTeamId: fantasyTeam.id,
            claims: myClaimsRaw,
            leagueClaims,
            leagueBids,
            waiverOrder,
        })}
        myBids={buildBidStatuses({ myTeam: fantasyTeam, bids: myBidsRaw, leagueBids })}
        availableFunds={computeAvailableFunds(fantasyTeam.fundsBalance, myBidsRaw)}
        targetGameweek={targetGameweek}
        targetGameweekLockTime={targetGameweekLockTime?.toISOString() ?? null}
        sidelinedByPlayerId={buildSidelinedLookup(sidelinedMap)}
    />
  )
}