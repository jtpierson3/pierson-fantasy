import styles from '@/app/admin/league/[id]/matchups/Matchups.module.css'
import type { ScoreDraft } from '@/app/admin/league/[id]/matchups/matchup-card/MatchupCard.helpers'
import type { Matchup } from '@/app/admin/league/[id]/matchups/matchupTypes'
import { Badge } from '@/app/components/ui/Badge'
import { Button } from '@/app/components/ui/Button'
import { Card } from '@/app/components/ui/Card'
import { TextInput } from '@/app/components/ui/TextInput'

type Props = {
    matchup: Matchup
    draft: ScoreDraft | undefined
    saving: boolean
    canScore: boolean
    onScoreChange: (field: keyof ScoreDraft, value: string) => void
    onToggleComplete: () => void
    onSave: () => void
}

type ScoreProps = {
    teamName: string
    value: string
    canScore: boolean
    onChange: (value: string) => void
}

function Score({ teamName, value, canScore, onChange }: ScoreProps) {
    if (!canScore) return <p className="item-title text-center">{value}</p>

    return (
        <TextInput
            type="number"
            step="0.01"
            className={styles.scoreInput}
            aria-label={`${teamName} score`}
            value={value}
            onChange={event => onChange(event.target.value)}
        />
    )
}

export default function MatchupCard({
    matchup,
    draft,
    saving,
    canScore,
    onScoreChange,
    onToggleComplete,
    onSave
}: Props) {
    return (
        <Card>
            <div className={styles.teams}>
                <div className="col-span-3">
                    <p className="item-title-truncated">{matchup.homeTeam.name}</p>
                    <p className="item-detail-truncated">{matchup.homeTeam.user.username}</p>
                </div>
                <div className="col-span-2">
                    <Score
                        teamName={matchup.homeTeam.name}
                        value={draft?.home ?? String(matchup.homePoints)}
                        canScore={canScore}
                        onChange={value => onScoreChange('home', value)}
                    />
                </div>
                <p className="col-span-2 item-detail text-center">vs</p>
                <div className="col-span-2">
                    <Score
                        teamName={matchup.awayTeam.name}
                        value={draft?.away ?? String(matchup.awayPoints)}
                        canScore={canScore}
                        onChange={value => onScoreChange('away', value)}
                    />
                </div>
                <div className="col-span-3 text-right">
                    <p className="item-title-truncated">{matchup.awayTeam.name}</p>
                    <p className="item-detail-truncated">{matchup.awayTeam.user.username}</p>
                </div>
            </div>

            {(canScore || matchup.isComplete) && (
                <div className={styles.cardActions}>
                    {matchup.isComplete && <Badge variant="success">Complete</Badge>}
                    {canScore && (
                        <>
                            <Button variant="secondary" size="sm" onClick={onToggleComplete} disabled={saving}>
                                {matchup.isComplete ? 'Mark incomplete' : 'Mark complete'}
                            </Button>
                            <Button size="sm" onClick={onSave} disabled={saving || !draft}>
                                {saving ? 'Saving...' : 'Save score'}
                            </Button>
                        </>
                    )}
                </div>
            )}
        </Card>
    )
}
