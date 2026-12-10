'use client'

import { useState, useMemo } from 'react'
import type { FantasyTeamWithPlayers } from '../types'
import PlayerListRow from '@/app/components/player-list-row/PlayerListRow'
import { POSITION_ID } from '@/lib/positions'

type Props = {
    team: FantasyTeamWithPlayers
}

type PositionFilter = 'ALL' | 'GK' | 'DEF' | 'MID' | 'ATT'

const POSITION_FILTERS: { id: PositionFilter; label: string; positionId: number | null }[] = [
    { id: 'ALL', label: 'All', positionId: null },
    { id: 'GK', label: 'GK', positionId: POSITION_ID.GK },
    { id: 'DEF', label: 'DEF', positionId: POSITION_ID.DEF },
    { id: 'MID', label: 'MID', positionId: POSITION_ID.MID },
    { id: 'ATT', label: 'ATT', positionId: POSITION_ID.ATT },
]

const POSITION_GROUPS = [
    { label: 'Goalkeepers', positionId: POSITION_ID.GK },
    { label: 'Defenders', positionId: POSITION_ID.DEF },
    { label: 'Midfielders', positionId: POSITION_ID.MID },
    { label: 'Attackers', positionId: POSITION_ID.ATT },
]

export default function TeamStats({ team }: Props) {
    const [search, setSearch] = useState('')
    const [positionFilter, setPositionFilter] = useState<PositionFilter>('ALL')

    const filtered = useMemo(() => {
        return team.players.filter(fp => {
            const matchesSearch = fp.player.display_name
                .toLowerCase()
                .includes(search.toLowerCase())
            const matchesPosition = 
                positionFilter === 'ALL' ||
                fp.player.position_id === POSITION_FILTERS.find(f => f.id === positionFilter)?.positionId
            return matchesSearch && matchesPosition
        })
    }, [team.players, search, positionFilter])

    return (
        <div className="max-w-2xl">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-medium text-gray-900">Team Stats</h2>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-4">
                {/* Search */}
                <input 
                    type="text"
                    placeholder="Search Team..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 w-48"
                />

                {/* Position Filters */}
                <div className="flex items-center gap-1">
                    {POSITION_FILTERS.map(pos => (
                        <button
                            key={pos.id}
                            onClick={() => setPositionFilter(pos.id)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                                positionFilter === pos.id
                                    ? 'bg-green-800 text-white'
                                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'    
                            }`}
                        >
                            {pos.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Advanced Filtering */}
            <details className="mb-4 bg-white border border-gray-100 rounded-xl overflow-hidden">
                <summary className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide cursor-pointer hover:bg-gray-50 transition-colors list-none flex items-center justify-between">
                    Advanced Filtering
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" className="text-gray-300">
                        <path d="m6 8L1 3h10L6 8z"/>
                    </svg>
                </summary>
                <div className="px-4 py-3 border-t border-gray-100">
                    <p className="text-xs text-gray-400">
                        Advanced filtering by points, goals, assists, and more will be available.
                    </p>
                </div>
            </details>

            {/* Player Count */}
            <p className="text-xs text-gray-400 mb-3">
                {filtered.length} of {team.players.length} players
            </p>

            {/* No Results */}
            {filtered.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-8">
                    No players found matching your search.
                </p>
            )}

            {/* Grouped by Position */}
            {POSITION_GROUPS.map(group => {
                const groupPlayers = filtered.filter(
                    fp => fp.player.position_id == group.positionId
                )
                if (groupPlayers.length === 0) return null

                return (
                    <div key={group.positionId} className="bg-white border border-gray-100 rounded-xl overflow-hidden mb-4">
                        <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                {group.label}
                            </p>
                            <p className="text-xs text-gray-400">{groupPlayers.length} players</p>
                        </div>
                        {groupPlayers.map(fp => (
                            <PlayerListRow 
                                key={fp.id}
                                player={fp.player}
                                team={fp.player.team}
                                isIR={fp.rosterSlot === 'IR'}
                            />
                        ))}
                    </div>
                )
            })}
        </div>
    )
}