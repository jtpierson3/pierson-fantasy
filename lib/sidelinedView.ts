export type SidelinedPlayerView = {
    id: string
    playerId: number
    playerName: string
    playerImage: string | null
    category: string
    typeName: string
    startDate: string
    endDate: string | null
    gamesMissed: number
}

export type MySidelinedPlayerView = SidelinedPlayerView & { teamName: string | null }

export type SidelinedTeamGroup = {
    team: { id: number; name: string; image_path: string }
    players: SidelinedPlayerView[]
}

type SidelinedRow = {
    id: string
    playerId: number
    category: string
    typeName: string
    startDate: Date
    endDate: Date | null
    gamesMissed: number
    player: { display_name: string; image_path: string }
}

type SidelinedRowWithTeam = SidelinedRow & {
    player: SidelinedRow['player'] & { teamId: number | null }
}

export function toSidelinedPlayerView(row: SidelinedRow): SidelinedPlayerView {
    return {
        id: row.id,
        playerId: row.playerId,
        playerName: row.player.display_name,
        playerImage: row.player.image_path,
        category: row.category,
        typeName: row.typeName,
        startDate: row.startDate.toISOString(),
        endDate: row.endDate?.toISOString() ?? null,
        gamesMissed: row.gamesMissed,
    }
}

export function groupSidelinedByTeam(
    teams: SidelinedTeamGroup['team'][],
    rows: SidelinedRowWithTeam[]
): SidelinedTeamGroup[] {
    return teams.map(team => ({
        team: { id: team.id, name: team.name, image_path: team.image_path },
        players: rows
            .filter(row => row.player.teamId === team.id)
            .map(toSidelinedPlayerView)
    }))
}
