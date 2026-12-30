import type { Prisma } from '@prisma/client'

export type League = Prisma.FantasyLeagueGetPayload<{
    include: {
        members: { include: { user: true } }
        teams: { include: { user: true } }
    }
}>

export type LeagueMember = League['members'][number]

export type User = LeagueMember['user']
