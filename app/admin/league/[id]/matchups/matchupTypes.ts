import type { Prisma } from '@prisma/client'

export type LeagueWithSchedule = Prisma.FantasyLeagueGetPayload<{
    include: {
        gameweeks: {
            include: {
                matchups: {
                    include: {
                        homeTeam: { include: { user: true } }
                        awayTeam: { include: { user: true } }
                    }
                }
            }
        }
    }
}>

export type Matchup = LeagueWithSchedule['gameweeks'][number]['matchups'][number]
