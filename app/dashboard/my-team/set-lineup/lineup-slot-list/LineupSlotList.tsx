import { Card } from '@/app/components/ui/Card'
import DraggableWrapper from '@/app/components/DraggableWrapper'
import PlayerListRow from '@/app/components/player-list-row/PlayerListRow'
import LineupEmptySlot from '@/app/dashboard/my-team/set-lineup/lineup-empty-slot/LineupEmptySlot'
import styles from '@/app/dashboard/my-team/set-lineup/SetLineup.module.css'
import type { PlayerWithDetails } from '@/app/dashboard/my-team/types'
import type { SidelinedLookup } from '@/lib/myTeamView'

type Props = {
    title: string
    slotPrefix: 'sub' | 'reserve' | 'ir'
    maxPlayers: number
    players: PlayerWithDetails[]
    sidelinedByPlayerId: SidelinedLookup
    onPlayerClick: (rosterPlayer: PlayerWithDetails, event: React.MouseEvent) => void
}

export default function LineupSlotList({
    title,
    slotPrefix,
    maxPlayers,
    players,
    sidelinedByPlayerId,
    onPlayerClick,
}: Props) {
    const emptySlotIds = Array.from(
        { length: Math.max(0, maxPlayers - players.length) },
        (_, index) => `${slotPrefix}-${players.length + index}`
    )

    return (
        <Card padding="none" className="overflow-hidden">
            <div className={styles.panelHeader}>
                <p className="section-label">{title} ({players.length}/{maxPlayers})</p>
            </div>
            {players.map(rosterPlayer => (
                <DraggableWrapper
                    key={rosterPlayer.id}
                    id={rosterPlayer.id}
                    onClick={event => onPlayerClick(rosterPlayer, event)}
                >
                    <PlayerListRow
                        player={rosterPlayer.player}
                        team={rosterPlayer.player.team}
                        isIR={rosterPlayer.rosterSlot === 'IR'}
                        size="sm"
                        sidelinedInfo={sidelinedByPlayerId[rosterPlayer.player.id] ?? null}
                    />
                </DraggableWrapper>
            ))}
            {emptySlotIds.map(slotId => (
                <LineupEmptySlot key={slotId} slotId={slotId} variant="list" />
            ))}
        </Card>
    )
}
