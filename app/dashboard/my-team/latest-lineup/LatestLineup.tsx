'use client'

import type { PlayerWithDetails } from '@/app/dashboard/my-team/types'
import { getFormationRows, type Formation } from '@/lib/formations'
import { assignAllRows } from '@/lib/lineupAssignment'
import { Card } from '@/app/components/ui/Card'
import PlayerCard from '@/app/components/player-card/PlayerCard'
import PitchMarkings from '@/app/components/pitch/PitchMarkings'
import styles from '@/app/dashboard/my-team/MyTeam.module.css'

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
    <div className={styles.sectionStack}>
      <div className="flex gap-4 h-full">
        {/* Pitch */}
        <div className="w-3/4">
          <div className="pitch-surface relative rounded-xl overflow-hidden h-full">
            <PitchMarkings />

            {/* Formation Badge */}
            <div className="absolute top-6 left-6 z-20">
              <span className="text-sm font-bold bg-pitch-content/20 text-pitch-content px-3.5 py-1.5 rounded-lg backdrop-blur-sm border border-pitch-content/30">
                {team.formation}
              </span>
            </div>

            <div className="relative z-10 flex flex-col justify-around py-6 px-4 min-h-[500px]">
              {assignedRows.map(row => (
                <div key={row.label} className={styles.pitchRow}>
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
        <div className="w-1/4 flex flex-col gap-2">
          <p className="section-label px-1 mb-1">Subs ({subs.length})</p>
          {subs
            .sort((a, b) => a.slotOrder - b.slotOrder)
            .map(fp => (
              <Card key={fp.id} className="flex flex-col items-center">
                <PlayerCard player={fp.player} points={0} size="sm" />
              </Card>
            ))}
        </div>
      </div>

      {/* Reserves */}
      <div>
        <p className="section-label px-1 mb-2">Reserves ({reserves.length})</p>
        <div className="grid grid-cols-7 gap-2">
          {reserves
            .sort((a,b) => a.slotOrder - b.slotOrder)
            .map(fp => (
              <Card key={fp.id} className="flex flex-col items-center relative">
                <span className="absolute top-1.5 left-1.5 text-xs font-medium text-content-muted bg-surface-sunken rounded-full w-5 h-5 flex items-center justify-center">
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
