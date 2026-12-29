export type User = {
    id: string
    username: string
    email: string
    isSiteAdmin: boolean
}

export type LeagueMember = {
    id: string
    isAdmin: boolean
    user: User
}

export type League = {
    id: string
    name: string
    description: string | null
    scheduleGenerated: boolean
    draftComplete: boolean
    members: LeagueMember[]
    teams: {
        id: string
        name: string
        user: { username: string }
        draftPosition: number | null
    }[]
}
