'use client'

import { useState, useMemo } from 'react'
import type { FantasyTeamWithPlayers } from '@/app/dashboard/my-team/types'
import PlayerListRow from '@/app/components/player-list-row/PlayerListRow'
import { POSITION_ID } from '@/lib/positions'
import { Button } from '@/app/components/ui/Button'
import { Card } from '@/app/components/ui/Card'
import { Expandable } from '@/app/components/ui/Expandable'
import { TextInput } from '@/app/components/ui/TextInput'
import styles from '@/app/dashboard/my-team/team-stats/TeamStats.module.css'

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
            <div className="split-row mb-4">
                <h2 className="item-title">Team Stats</h2>
            </div>

            {/* Filters */}
            <div className={styles.filters}>
                {/* Search */}
                <TextInput 
                    aria-label="Search team"
                    placeholder="Search Team..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-48"
                />

                {/* Position Filters */}
                <div className="flex items-center gap-1">
                    {POSITION_FILTERS.map(pos => (
                        <Button
                            key={pos.id}
                            size="sm"
                            variant={positionFilter === pos.id ? 'primary' : 'secondary'}
                            aria-pressed={positionFilter === pos.id}
                            onClick={() => setPositionFilter(pos.id)}
                        >
                            {pos.label}
                        </Button>
                    ))}
                </div>
            </div>

            {/* Advanced Filtering */}
            <Expandable
                className="mb-4"
                header={
                    <span className="section-label">
                        Advanced Filtering
                    </span>
                }
            >
                <p className="item-detail">
                    Advanced filtering by points, goals, assists, and more will be available.
                </p>
            </Expandable>

            {/* Player Count */}
            <p className="helper-text">
                {filtered.length} of {team.players.length} players
            </p>

            {/* No Results */}
            {filtered.length === 0 && (
                <p className="muted-text text-center py-8">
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
                    <Card key={group.positionId} padding="none" className="overflow-hidden mb-4">
                        <div className={styles.groupHeader}>
                            <p className="section-label">{group.label}</p>
                            <p className="item-detail">{groupPlayers.length} players</p>
                        </div>
                        {groupPlayers.map(fp => (
                            <PlayerListRow 
                                key={fp.id}
                                player={fp.player}
                                team={fp.player.team}
                                isIR={fp.rosterSlot === 'IR'}
                            />
                        ))}
                    </Card>
                )
            })}
        </div>
    )
}
