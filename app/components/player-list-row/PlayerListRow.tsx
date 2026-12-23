import Image from 'next/image'
import { classNames } from '@/lib/classNames'
import { getPositionShort, getPositionColor } from '@/lib/positions'
import { isPremierLeagueEligible } from '@/lib/playerEligibility'
import type { DisplayPlayer, DisplayTeam } from '@/lib/playerTypes'
import { Button } from '@/app/components/ui/Button'
import { getStatusBadgeClass } from '@/app/components/player-list-row/PlayerListRow.helpers'
import styles from '@/app/components/player-list-row/PlayerListRow.module.css'

type SidelinedInfo = {
    category: string
    typeName: string
    endDate: string | null
}

type Props = {
    player: DisplayPlayer
    team?: DisplayTeam | null
    size?: 'sm' | 'md'
    isIR?: boolean
    onIRToggle?: () => void
    irSpotsAvailable?: boolean
    showPoints?: boolean
    points?: number
    sidelinedInfo?: SidelinedInfo | null
}

export default function PlayerListRow({
    player,
    team,
    size = 'md',
    isIR = false,
    onIRToggle,
    irSpotsAvailable = true,
    showPoints = true,
    points,
    sidelinedInfo,
}: Props) {
    const isCompact = size == 'sm'
    const eligible = isPremierLeagueEligible(team?.leagueId)

    return (
        <div className={classNames(
            styles.row,
            isIR || !eligible ? 'bg-danger-soft hover:bg-danger-soft/70' : 'hover:bg-surface-sunken' 
        )}>
            {/* Jersey Number */}
            <div className={styles.jerseyNumber}>
                {player.jersey_number ?? '-'}
            </div>

            {/* Player Image */}
            <div className={styles.playerImage}>
                <Image 
                    src={player.image_path}
                    alt={player.display_name}
                    fill
                    sizes="32px"
                    className="object-contain rounded-full"
                />
                {sidelinedInfo && (
                    <div
                        className={styles.sidelinedBadge}
                        title={`${sidelinedInfo.typeName}${sidelinedInfo.endDate ? ` (until ${new Date(sidelinedInfo.endDate).toLocaleDateString()})` : ''}`}
                    >
                        {sidelinedInfo.category === 'suspended' ? (
                            <div className="sidelined-marker" />
                        ) : (
                            <span className={styles.injuryMark}>+</span>
                        )}
                    </div>
                )}
            </div>

            {/* Name and Team */}

            <div className="fill-column">
                <p className={classNames(styles.playerName, isIR ? 'text-danger-soft-content' : 'text-content')}>
                    {player.display_name}
                </p>

                {/* sm stacked layout - badge and position underneath name */}
                {isCompact ? (
                    <div className={styles.teamLineCompact}>
                       {team && (
                            <>
                                <div className={styles.teamLogo}>
                                    <Image 
                                        src={team.image_path}
                                        alt={team.name}
                                        fill
                                        sizes="32px"
                                        className="object-contain"
                                    />
                                </div>
                                <p className="item-detail-truncated">{team.name}</p>
                                <span className="text-content-muted">-</span>
                            </>
                        )}
                        <span className={classNames(styles.positionChip, 'px-1.5',
                            getStatusBadgeClass(isIR, eligible, getPositionColor(player.position_id))
                        )}>
                            {isIR ? 'IR' : !eligible ? 'NA' :  getPositionShort(player.position_id)}
                        </span>
                    </div>
                ) : (
                    /* md: team name on second line, position separate */
                    team && (
                        <div className={styles.teamLine}>
                            <div className={styles.teamLogo}>
                                <Image 
                                    src={team.image_path}
                                    alt={team.name}
                                    fill
                                    sizes="32px"
                                    className="object-contain"
                                />
                            </div>
                            <p className="item-detail-truncated">{team.name}</p>
                        </div>
                    )
                )}
            </div>

            {/* POSITION BADGE */}
            {!isCompact && (
                <span className={classNames(styles.positionChip, 'flex-shrink-0 px-2',
                    getStatusBadgeClass(isIR, eligible, getPositionColor(player.position_id))
                )}>
                    { isIR? 'IR' : !eligible ? 'NA' : getPositionShort(player.position_id)}
                </span>
            )}
            
            {/* Points */}
            {showPoints && points !== undefined && (
                <span className={styles.points}>
                    {points ?? '0'}
                </span>
            )}
            

            {/* IR Toggle Button */}
            {onIRToggle && (
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={onIRToggle}
                    disabled={!isIR && (!irSpotsAvailable || !eligible)}
                    title={!eligible ? 'This player is not yet eligible for IR' : undefined}
                    className="flex-shrink-0"
                >
                    {isIR ? 'Remove IR' : 'Add IR'}
                </Button>
            )}
        </div>
    )
}