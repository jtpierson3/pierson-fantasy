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
    onScoreChange: (field: keyof ScoreDraft, value: string) => void
    onToggleComplete: () => void
    onSave: () => void
}

export default function MatchupCard({
    matchup,
    draft,
    saving,
    onScoreChange,
    onToggleComplete,
    onSave
}: Props) {
    return (
        <Card>
            <div className={styles.teams}>
                <div className="col-span-3">
                    <p className="item-title truncate">{matchup.homeTeam.name}</p>
                    <p className="item-detail-truncated">{matchup.homeTeam.user.username}</p>
                </div>
                <div className="col-span-2">
                    <TextInput
                        type="number"
                        step="0.01"
                        className={styles.scoreInput}
                        aria-label={`${matchup.homeTeam.name} score`}
                        value={draft?.home ?? String(matchup.homePoints)}
                        onChange={event => onScoreChange('home', event.target.value)}
                    />
                </div>
                <p className="col-span-2 item-detail text-center">vs</p>
                <div className="col-span-2">
                    <TextInput
                        type="number"
                        step="0.01"
                        className={styles.scoreInput}
                        aria-label={`${matchup.awayTeam.name} score`}
                        value={draft?.away ?? String(matchup.awayPoints)}
                        onChange={event => onScoreChange('away', event.target.value)}
                    />
                </div>
                <div className="col-span-3 text-right">
                    <p className="item-title truncate">{matchup.awayTeam.name}</p>
                    <p className="item-detail-truncated">{matchup.awayTeam.user.username}</p>
                </div>
            </div>

            <div className={styles.cardActions}>
                {matchup.isComplete && <Badge variant="success">Complete</Badge>}
                <Button variant="secondary" size="sm" onClick={onToggleComplete} disabled={saving}>
                    {matchup.isComplete ? 'Mark incomplete' : 'Mark complete'}
                </Button>
                <Button size="sm" onClick={onSave} disabled={saving || !draft}>
                    {saving ? 'Saving...' : 'Save score'}
                </Button>
            </div>
        </Card>
    )
}
