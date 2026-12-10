import Image from "next/image"
import { getPositionColor, getPositionShort } from "@/lib/positions"
import { isPremierLeagueEligible } from "@/lib/playerEligibility"
import { DisplayPlayer } from "@/lib/playerTypes"
import { getSideBorderClass } from "./PlayerCard.helpers"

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
        <div className={`flex flex-col items-center gap-1 ${didNotPlay ? 'opacity-40' : ''}`}>
            <div className={`relative ${imageSize}`}>
                <Image 
                    src={player.image_path}
                    alt={player.display_name}
                    fill
                    sizes="32px"
                    className={`object-contain rounded-full bg-surface ${borderWidth} ${getSideBorderClass(isHomeTeam)} shadow-sm`}
                />
                {sidelinedInfo && (
                    <div
                        className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-surface flex items-center justify-center shadow-sm group cursor-help"
                        title={`${sidelinedInfo.typeName}${sidelinedInfo.endDate ? ` (until ${new Date(sidelinedInfo.endDate).toLocaleDateString()})`: ''}`}
                    >
                        {sidelinedInfo.category === 'suspended' ? (
                            <div className="w-2 h-2.5 bg-danger rounded-sm"/>
                        ) : (
                            <span className="text-danger text-[10px] font-bold leading-none"></span>
                        )}
                    </div>
                )}

                {subResultInfo && subResultInfo.rule === 'STANDARD_SUB' && (
                    <div
                        className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-surface shadow-sm flex flex-col items-center justify-center cursor-help"
                        title={subResultInfo.otherPlayerName ? `Auto-sub: ${subResultInfo.otherPlayerName}` : 'Auto-substitution'}
                    >
                        <span className="text-accent text-[8px] leading-none">→</span>
                        <span className="text-danger text-[8px] leading-none">←</span>
                    </div>
                )}

                {subResultInfo && subResultInfo.rule === 'RESERVE_UPGRADE' && subResultInfo.role === 'IN' && (
                    <div
                        className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-surface shadow-sm flex items-center justify-center cursor-help"
                        title={subResultInfo.otherPlayerName ? `Promoted from reserves for ${subResultInfo.otherPlayerName}` : 'Promoted from reserves'}
                    >
                        <span className="text-accent text-xs font-bold leading-none">+</span>
                    </div>
                )}

                {subResultInfo && subResultInfo.rule === 'RESERVE_UPGRADE' && subResultInfo.role === 'OUT' && (
                    <div
                        className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-surface shadow-sm flex items-center justify-center cursor-help"
                        title={subResultInfo.otherPlayerName ? `Replaced by ${subResultInfo.otherPlayerName}` : 'Moved to reserves'}
                    >
                        <span className="text-accent text-xs font-bold leading-none">-</span>
                    </div>
                )}

                {subResultInfo && subResultInfo.rule === 'NOBODY_ELIGIBLE' && subResultInfo.role === 'IN' && (
                    <div 
                        className="absolute inset-0 rounded-full bg-danger/70 flex items-center justify-center cursor-help"
                        title="No eligible replacement - this slot scored 0"
                    />
                )}

                {subResultInfo && subResultInfo.rule === 'NOBODY_ELIGIBLE' && subResultInfo.role === 'OUT' && (
                    <div 
                        className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-surface flex items-center justify-center shadow-sm cursor-help"
                        title="No eligible replacement was available - moved to reserves"
                    >
                        <div className="w-2 h-2.5 bg-danger rounded-sm" />
                    </div>
                )}

                {flagReason && (
                    <div
                        className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-warning flex items-center justify-center shadow-sm cursor-help"
                        title={flagReason === 'unexpected-position'
                            ? 'Played a different position than expected - may need review'
                            : 'No position recorded for this match - needs review'
                        }
                    >
                        <span className="text-warning-content text-[9px] font-bold leading-none">!</span>
                    </div>
                )}
            </div>
            {showName && (
                <div className="flex flex-col items-center gap-1 mt-0.5">
                    <p className="text-xs font-medium text-content truncate leading-tight">
                        {player.display_name.split(' ').pop()}
                    </p>
                    <span className={`text-xs px-1 rounded font-medium border ${eligible ? getPositionColor(player.position_id) : 'bg-warning text-warning-content border-warning-content/30'}`}>
                        {eligible ? (positionLabel ?? getPositionShort(player.position_id)) : 'NA'}
                    </span>
                    {points !== undefined && (
                        <span className="text-xs font-medium bg-content text-surface px-1.5 py-0.5 rounded-md">
                            {points}pts
                        </span>
                    )}
                    {outOfPosition && (
                        <div className="absolute top-0 right-0 w-4 h-4 bg-warning text-warning-content rounded-full flex items-center justify-center text-[8px]">
                            !
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}