import Image from 'next/image'
import { getPositionShort, getPositionColor } from '@/lib/positions'
import { isPremierLeagueEligible } from '@/lib/playerEligibility'
import type { DisplayPlayer, DisplayTeam } from '@/lib/playerTypes'
import { Button } from '@/app/components/ui/Button'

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
        <div className={`flex items-center gap-3 px-4 py-3 border-b border-line last:border-0 transition-colors ${
            isIR ? 'bg-danger-soft hover:bg-danger-soft/70'
            : !eligible ? 'bg-danger-soft hover:bg-danger-soft/70'
            : 'hover:bg-surface-raised' 
        }`}>
            {/* Jersey Number */}
            <div className="w-6 text-xs text-content-muted text-center flex-shrink-0">
                {player.jersey_number ?? '-'}
            </div>

            {/* Player Image */}
            <div className="relative w-8 h-8 flex-shrink-0">
                <Image 
                    src={player.image_path}
                    alt={player.display_name}
                    fill
                    sizes="32px"
                    className="object-contain rounded-full"
                />
                {sidelinedInfo && (
                    <div
                        className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-surface flex items-center justify-center shadow-sm cursor-help"
                        title={`${sidelinedInfo.typeName}${sidelinedInfo.endDate ? ` (until ${new Date(sidelinedInfo.endDate).toLocaleDateString()})` : ''}`}
                    >
                        {sidelinedInfo.category === 'suspended' ? (
                            <div className="w-2 h-2.5 bg-danger rounded-sm" />
                        ) : (
                            <span className="text-danger font-black leading-none" style={{ fontSize: '20px' }}>+</span>
                        )}
                    </div>
                )}
            </div>

            {/* Name and Team */}

            <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${isIR ? ' text-danger-soft-content' : 'text-content'}`}>
                    {player.display_name}
                </p>

                {/* sm stacked layout - badge and position underneath name */}
                {isCompact ? (
                    <div className="flex items-center gap-1.5 mt-0.5">
                       {team && (
                            <>
                                <div className="relative w-3.5 h-3.5 flex-shrink-0">
                                    <Image 
                                        src={team.image_path}
                                        alt={team.name}
                                        fill
                                        sizes="32px"
                                        className="object-contain"
                                    />
                                </div>
                                <p className="text-xs text-content-muted truncate">{team.name}</p>
                                <span className="text-content-muted">-</span>
                            </>
                        )}
                        <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium border ${
                            isIR ? 'bg-danger-soft text-danger-soft-content border-danger-soft-content/30' 
                            : !eligible ? 'bg-warning text-warning-content border-warning-content/30'
                            : getPositionColor(player.position_id)
                        }`}>
                            {isIR ? 'IR' : !eligible ? 'NA' :  getPositionShort(player.position_id)}
                        </span>
                    </div>
                ) : (
                    /* md: team name on second line, position separate */
                    team && (
                        <div className="flex items-center gap-1 mt-0.5">
                            <div className="relative w-3.5 h-3.5 flex-shrink-0">
                                <Image 
                                    src={team.image_path}
                                    alt={team.name}
                                    fill
                                    sizes="32px"
                                    className="object-contain"
                                />
                            </div>
                            <p className="text-xs text-content-muted truncate">{team.name}</p>
                        </div>
                    )
                )}
            </div>

            {/* POSITION BADGE */}
            {!isCompact ? (
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium border flex-shrink-0 ${
                    isIR ? 'bg-danger-soft text-danger-soft-content border-danger-soft-content/30' 
                    : !eligible ? 'bg-warning text-warning-content border-warning-content/30'
                    : getPositionColor(player.position_id)
                }`}>
                    { isIR? 'IR' : !eligible ? 'NA' : getPositionShort(player.position_id)}
                </span>
            ) : (
                <></>
            )}
            
            {/* Points */}
            {showPoints && points !== undefined && (
                <span className="text-sm font-medium text-content flex-shrink-0 w-12 text-right">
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