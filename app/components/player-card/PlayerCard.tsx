import Image from 'next/image'
import { classNames } from '@/lib/classNames'
import { getPositionColor, getPositionShort } from '@/lib/positions'
import { isPremierLeagueEligible } from '@/lib/playerEligibility'
import { DisplayPlayer } from '@/lib/playerTypes'
import { getSideBorderClass } from '@/app/components/player-card/PlayerCard.helpers'
import styles from '@/app/components/player-card/PlayerCard.module.css'

type SubRule = 'NONE' | 'STANDARD_SUB' | 'RESERVE_UPGRADE' | 'NOBODY_ELIGIBLE'

type SubResultInfo = {
    rule: SubRule
    role: 'IN' | 'OUT' // whether this player was the one who came in or the one who was displaced.
    otherPlayerName?: string // for the tooltip e.g. "Swapped for Solanke"
}

type Props = {
    player: DisplayPlayer,
    size?: 'sm' | 'md'
    showName?: boolean
    points?: number
    positionLabel?: string
    outOfPosition?: boolean
    isHomeTeam?: boolean
    sidelinedInfo?: { category: string; typeName: string; endDate: string | null } | null
    subResultInfo?: SubResultInfo | null
    didNotPlay?: boolean
    flagReason?: 'unexpected-position' | 'missing-position' | null
}

export default function PlayerCard({ player, size = 'md', showName = true, points, positionLabel, outOfPosition, isHomeTeam, sidelinedInfo, subResultInfo, didNotPlay, flagReason }: Props) {
    const imageSize = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10'
    const borderWidth = size === 'sm' ? 'border' : 'border-2'
    const eligible = isPremierLeagueEligible(player.team?.leagueId)

    return (
        <div className={classNames(styles.stack, didNotPlay && 'opacity-40')}>
            <div className={classNames('relative', imageSize)}>
                <Image 
                    src={player.image_path}
                    alt={player.display_name}
                    fill
                    sizes="32px"
                    className={classNames(styles.photo, borderWidth, getSideBorderClass(isHomeTeam))}
                />
                {sidelinedInfo && (
                    <div
                        className={styles.statusBadge}
                        title={`${sidelinedInfo.typeName}${sidelinedInfo.endDate ? ` (until ${new Date(sidelinedInfo.endDate).toLocaleDateString()})`: ''}`}
                    >
                        {sidelinedInfo.category === 'suspended' ? (
                            <div className="sidelined-marker"/>
                        ) : (
                            <span className={styles.injuryMark}>+</span>
                        )}
                    </div>
                )}

                {subResultInfo && subResultInfo.rule === 'STANDARD_SUB' && (
                    <div
                        className={classNames(styles.swapBadge, 'flex-col')}
                        title={subResultInfo.otherPlayerName ? `Auto-sub: ${subResultInfo.otherPlayerName}` : 'Auto-substitution'}
                    >
                        <span className={classNames(styles.swapArrow, 'text-accent')}>→</span>
                        <span className={classNames(styles.swapArrow, 'text-danger')}>←</span>
                    </div>
                )}

                {subResultInfo && subResultInfo.rule === 'RESERVE_UPGRADE' && subResultInfo.role === 'IN' && (
                    <div
                        className={styles.swapBadge}
                        title={subResultInfo.otherPlayerName ? `Promoted from reserves for ${subResultInfo.otherPlayerName}` : 'Promoted from reserves'}
                    >
                        <span className={styles.swapSign}>+</span>
                    </div>
                )}

                {subResultInfo && subResultInfo.rule === 'RESERVE_UPGRADE' && subResultInfo.role === 'OUT' && (
                    <div
                        className={styles.swapBadge}
                        title={subResultInfo.otherPlayerName ? `Replaced by ${subResultInfo.otherPlayerName}` : 'Moved to reserves'}
                    >
                        <span className={styles.swapSign}>-</span>
                    </div>
                )}

                {subResultInfo && subResultInfo.rule === 'NOBODY_ELIGIBLE' && subResultInfo.role === 'IN' && (
                    <div 
                        className={styles.noCoverOverlay}
                        title="No eligible replacement - this slot scored 0"
                    />
                )}

                {subResultInfo && subResultInfo.rule === 'NOBODY_ELIGIBLE' && subResultInfo.role === 'OUT' && (
                    <div 
                        className={styles.statusBadge}
                        title="No eligible replacement was available - moved to reserves"
                    >
                        <div className="sidelined-marker" />
                    </div>
                )}

                {flagReason && (
                    <div
                        className={styles.flagBadge}
                        title={flagReason === 'unexpected-position'
                            ? 'Played a different position than expected - may need review'
                            : 'No position recorded for this match - needs review'
                        }
                    >
                        <span className={styles.flagMark}>!</span>
                    </div>
                )}
            </div>
            {showName && (
                <div className={classNames(styles.stack, 'mt-0.5')}>
                    <p className={styles.playerName}>
                        {player.display_name.split(' ').pop()}
                    </p>
                    <span className={classNames(styles.positionChip, eligible
                        ? getPositionColor(player.position_id)
                        : 'bg-warning text-warning-content border-warning-content/30')}
                    >
                        {eligible ? (positionLabel ?? getPositionShort(player.position_id)) : 'NA'}
                    </span>
                    {points !== undefined && (
                        <span className={styles.pointsChip}>
                            {points}pts
                        </span>
                    )}
                    {outOfPosition && (
                        <div className={styles.outOfPositionMark}>!</div>
                    )}
                </div>
            )}
        </div>
    )
}