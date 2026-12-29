export type TeamInDraft = {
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

export function moveEntry(order: DraftOrderEntry[], index: number, direction: -1 | 1): DraftOrderEntry[] {
    const target = index + direction
    if (target < 0 || target >= order.length) return order

    const moved = [...order]
    ;[moved[index], moved[target]] = [moved[target], moved[index]]
    return moved
}
