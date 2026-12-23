'use client'

import type { PlayerWithDetails } from '@/app/dashboard/my-team/types'
import { getFormationRows, type Formation } from '@/lib/formations'
import { assignAllRows } from '@/lib/lineupAssignment'
import { classNames } from '@/lib/classNames'
import { Card } from '@/app/components/ui/Card'
import PlayerCard from '@/app/components/player-card/PlayerCard'
import PitchMarkings from '@/app/components/pitch/PitchMarkings'
import myTeamStyles from '@/app/dashboard/my-team/MyTeam.module.css'
import styles from '@/app/dashboard/my-team/latest-lineup/LatestLineup.module.css'

type TeamForLineup = {
  formation: string
  players: PlayerWithDetails[]
}

type Props = {
  team: TeamForLineup
}

export default function LatestLineup({ team }: Props) {
  const starters = team.players.filter(p => p.rosterSlot === 'STARTER')
  const subs = team.players.filter(p => p.rosterSlot === 'SUB')
  const reserves = team.players.filter(p => p.rosterSlot === 'RESERVE')

  const { result: assignedRows } = assignAllRows(
    getFormationRows(team.formation as Formation),
    starters
  )

  return (
    <div className={myTeamStyles.sectionStack}>
      <div className="flex gap-4 h-full">
        {/* Pitch */}
        <div className="w-3/4">
          <div className={styles.pitch}>
            <PitchMarkings />

            {/* Formation Badge */}
            <div className={styles.formationBadgePosition}>
              <span className={styles.formationBadge}>
                {team.formation}
              </span>
            </div>

            <div className={styles.pitchPlayers}>
              {assignedRows.map(row => (
                <div key={row.label} className={myTeamStyles.pitchRow}>
                  {row.slots.map((slot, i) => {
                    const fp = row.assigned[i]
                    if (!fp) return <div key={i} className="w-14 h-14" />
                    const slotPositionLabel = slot.type === 'fixed' ? slot.position : slot.label
                    return (
                      <PlayerCard
                        key={fp.id}
                        player={fp.player}
                        positionLabel={slotPositionLabel}
                        points={0}
                      />
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Subs */}
        <div className="w-1/4 stacked-list">
          <p className={classNames(styles.groupLabel, 'mb-1')}>Subs ({subs.length})</p>
          {subs
            .sort((a, b) => a.slotOrder - b.slotOrder)
            .map(fp => (
              <Card key={fp.id} className={styles.benchCard}>
                <PlayerCard player={fp.player} points={0} size="sm" />
              </Card>
            ))}
        </div>
      </div>

      {/* Reserves */}
      <div>
        <p className={classNames(styles.groupLabel, 'mb-2')}>Reserves ({reserves.length})</p>
        <div className="grid grid-cols-7 gap-2">
          {reserves
            .sort((a,b) => a.slotOrder - b.slotOrder)
            .map(fp => (
              <Card key={fp.id} className={classNames(styles.benchCard, 'relative')}>
                <span className={styles.reserveNumber}>
                  {fp.slotOrder}
                </span>
                <PlayerCard player={fp.player} points={0} size="sm" />
              </Card>
            ))}
        </div>
      </div>
    </div>
  )
}
