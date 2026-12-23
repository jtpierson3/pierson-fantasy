import { Card } from '@/app/components/ui/Card'
import DraggableWrapper from '@/app/components/DraggableWrapper'
import PlayerCard from '@/app/components/player-card/PlayerCard'
import PlayerListRow from '@/app/components/player-list-row/PlayerListRow'
import { assignLineupRows } from '@/app/dashboard/my-team/set-lineup/SetLineup.helpers'
import LineupEmptySlot from '@/app/dashboard/my-team/set-lineup/lineup-empty-slot/LineupEmptySlot'
import type { PlayerWithDetails } from '@/app/dashboard/my-team/types'
import { getFormationRows, getPositionType, type Formation } from '@/lib/formations'
import type { SidelinedLookup } from '@/lib/myTeamView'
import PitchMarkings from '@/app/components/pitch/PitchMarkings'
import myTeamStyles from '@/app/dashboard/my-team/MyTeam.module.css'
import styles from '@/app/dashboard/my-team/set-lineup/SetLineup.module.css'

type Props = {
    formation: Formation
    starters: PlayerWithDetails[]
    sidelinedByPlayerId: SidelinedLookup
    onPlayerClick: (rosterPlayer: PlayerWithDetails, event: React.MouseEvent) => void
}

export default function LineupPitch({ formation, starters, sidelinedByPlayerId, onPlayerClick }: Props) {
    const { result: assignedRows, overflow: overflowStarters } = assignLineupRows(
        getFormationRows(formation),
        starters
    )

    return(
        <>
        <div className={styles.pitch}>
              <PitchMarkings />

              {/* Players / empty slots */}
              <div className={styles.pitchPlayers}>
                {assignedRows.map(row => {
                  return (
                    <div key={row.label} className={myTeamStyles.pitchRow}>
                        {row.slots.map((slot, i) => {
                            const fp = row.assigned[i]
                            const slotId = `pitch-${row.label}-${i}`
                            const slotPositionLabel = slot.type === 'fixed' ? slot.position : slot.label
                            
                            const naturalPositionType = getPositionType(
                                fp?.player.detailed_position_id,
                                fp?.player.position_id
                            )
                            const slotPosType = slot.type === 'fixed' ? slot.position : null
                            const outOfPosition = slotPosType !== null && naturalPositionType !== slotPosType

                            return fp
                                ? <DraggableWrapper
                                    key={fp.id}
                                    id={fp.id}
                                    onClick={e => onPlayerClick(fp, e)}
                                >
                                    <PlayerCard
                                        player={fp.player}
                                        positionLabel={slotPositionLabel}
                                        outOfPosition={outOfPosition}
                                        sidelinedInfo={sidelinedByPlayerId[fp.player.id] ?? null}
                                    />
                                </DraggableWrapper>
                                : <LineupEmptySlot key={slotId} slotId={slotId} variant="pitch" slot={slot}/>
                        })}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Overflow Starters */}
            {overflowStarters.length > 0 && (
                <Card padding="none" className={styles.stackedCard}>
                    <div className={styles.overflowHeader}>
                        <p className={styles.overflowTitle}>
                            Does Not Fit Formation: ({overflowStarters.length})
                        </p>
                    </div>
                    {overflowStarters.map(fp => (
                        <DraggableWrapper
                            key={fp.id}
                            id={fp.id}
                            onClick={e => onPlayerClick(fp, e)}
                        >
                            <PlayerListRow 
                                player={fp.player}
                                team={fp.player.team}
                                isIR={fp.rosterSlot === 'IR'}
                                size="sm"
                                sidelinedInfo={sidelinedByPlayerId[fp.player.id] ?? null}
                            />
                        </DraggableWrapper>
                    ))}
                </Card>
            )}
        </>
    )
}