import { toSidelinedPlayerView, groupSidelinedByTeam } from './sidelinedView'

function sidelinedRow(overrides: Partial<Parameters<typeof toSidelinedPlayerView>[0]> = {}) {
    return {
        id: 'row-1',
        playerId: 7,
        category: 'injury',
        typeName: 'Hamstring Injury',
        startDate: new Date('2026-12-01T00:00:00.000Z'),
        endDate: new Date('2026-12-20T00:00:00.000Z'),
        gamesMissed: 3,
        player: { display_name: 'Bukayo Saka', image_path: 'https://example.com/saka.png' },
        ...overrides,
    }
}

describe('toSidelinedPlayerView', () => {
    it('flattens the row and its player into display fields', () => {
        expect(toSidelinedPlayerView(sidelinedRow())).toEqual({
            id: 'row-1',
            playerId: 7,
            playerName: 'Bukayo Saka',
            playerImage: 'https://example.com/saka.png',
            category: 'injury',
            typeName: 'Hamstring Injury',
            startDate: '2026-12-01T00:00:00.000Z',
            endDate: '2026-12-20T00:00:00.000Z',
            gamesMissed: 3,
        })
    })

    it('turns an open-ended absence into a null endDate', () => {
        const view = toSidelinedPlayerView(sidelinedRow({ endDate: null }))
        expect(view.endDate).toBeNull()
    })
})

function teamRecord(id: number, name: string) {
    return { id, name, image_path: `https://example.com/${id}.png`}
}

function rowForTeam(id: string, teamId: number) {
    return {
        ...sidelinedRow({ id }),
        player: { display_name: id, image_path: '', teamId },
    }
}

describe('groupSidelinedByTeam', () => {
    it('keeps every team in the order given, even with nobody sidelined', () => {
        const groups = groupSidelinedByTeam([teamRecord(1, 'Arsenal'), teamRecord(2, 'Chelsea')], [])
        expect(groups.map(group => group.team.name)).toEqual(['Arsenal', 'Chelsea'])
        expect(groups.every(group => group.players.length === 0)).toBe(true)
    })

    it("puts each row under its player's team and keeps the row order", () => {
        const groups = groupSidelinedByTeam(
            [teamRecord(1, 'Arsenal'), teamRecord(2, 'Chelsea')],
            [rowForTeam('a1', 1), rowForTeam('c1', 2), rowForTeam('a2', 1)]
        )
        expect(groups[0].players.map(player => player.id)).toEqual(['a1', 'a2'])
        expect(groups[1].players.map(player => player.id)).toEqual(['c1'])
    })

    it('ignores rows for players on teams that were not passed in', () => {
        const groups = groupSidelinedByTeam([teamRecord(1, 'Arsenal')], [rowForTeam('x1', 99)])
        expect(groups[0].players).toEqual([])
    })
})
