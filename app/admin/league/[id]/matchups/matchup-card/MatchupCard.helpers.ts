export type ScoreDraft = { home: string; away: string }

type SavedScores = { homePoints: number; awayPoints: number }

export function applyScoreEdit(
    draft: ScoreDraft | undefined,
    saved: SavedScores,
    field: keyof ScoreDraft,
    value: string
): ScoreDraft {
    const current = draft ??  {
        home: String(saved.homePoints),
        away: String(saved.awayPoints),
    }
    return { ...current, [field]: value }
}
