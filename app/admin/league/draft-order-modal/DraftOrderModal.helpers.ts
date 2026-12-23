type TeamInDraft = {
    id: string
    name: string
    draftPosition: number | null
    user: { username: string }
}

export type DraftOrderEntry = { id: string; name: string; username: string }

export function toDraftOrder(teams: TeamInDraft[]): DraftOrderEntry[] {
    return [...teams]
        .sort((first, second) => (first.draftPosition ?? Infinity) - (second.draftPosition ?? Infinity) || 0)
        .map(team => ({
            id: team.id,
            name: team.name,
            username: team.user.username,
        }))
}
