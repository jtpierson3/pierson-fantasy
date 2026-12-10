'use client'

import { useState, useCallback } from 'react'
import Image from 'next/image'
import { isPremierLeagueEligible } from '@/lib/playerEligibility'
import { Card } from '@/app/components/ui/Card'
import { Button } from '@/app/components/ui/Button'
import { TextInput } from '@/app/components/ui/TextInput'
import styles from './FuturePlayerSearch.module.css'

type SearchResult = {
    id: number
    display_name: string
    image_path: string | null
    team: { id: number; name: string; image_path: string | null; leagueId?: number } | null
    currentClubName: string | null
}

type Props = {
    onSelect: (player: SearchResult) => void
}

export default function FuturePlayerSearch({ onSelect }: Props) {
    const [expanded, setExpanded] = useState(false)
    const [query, setQuery] = useState('')
    const [results, setResults] = useState<SearchResult[]>([])
    const [searching, setSearching] = useState(false)
    const [searched, setSearched] = useState(false)
    const [error, setError] = useState<string | null>(null)

    // Reservation from state
    const [showReserveForm, setShowReserveForm] = useState(false)
    const [reserveName, setReserveName] = useState('')
    const [reserveClub, setReserveClub] = useState('')
    const [reserving, setReserving] = useState(false)

    const handleSearch = useCallback(async () => {
        if (query.trim().length < 2) return
        setSearching(true)
        setError(null)
        setSearched(true)
        try {
            const res = await fetch(`/api/waivers/search-local-players?q=${encodeURIComponent(query.trim())}`)
            const data = await res.json()
            if (!res.ok) throw new Error(data.error ?? 'Search failed')
            setResults(data.players ?? [])
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Search failed')
            setResults([])
        } finally {
            setSearching(false)
        }
    }, [query])

    const handleReserve = useCallback(async () => {
        if (!reserveName.trim() || !reserveClub.trim()) {
            setError('Both player name and current club are required')
            return
        }
        setReserving(true)
        setError(null)
        try {
            const res = await fetch('/api/waivers/reserve-future-player', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ displayName: reserveName, currentClubName: reserveClub })
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error ?? 'Failed to reserve player')
            onSelect(data.player)
            setShowReserveForm(false)
            setReserveName('')
            setReserveClub('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to reserve player')
        }
    }, [reserveName, reserveClub, onSelect])

    if (!expanded) {
        return (
            <button
                onClick={() => setExpanded(true)}
                className={styles.linkButton}
            >
                Can&apos;t find them? Reserve a future transfer target
            </button>
        )
    }

    return (
        <Card>
            <p className="text-xs text-content-muted mb-3">
                Search for a player who has already been reserved by someone in the league, or add a new future transfer target below
            </p>

            <div className="flex gap-2 mb-3">
                <TextInput
                    aria-label="Search reserved players"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSearch()}
                    placeholder="Search reserved players..."
                    className="flex-1"
                />
                <Button
                    size="sm"
                    onClick={handleSearch}
                    disabled={searching || query.trim().length < 2}
                >
                    {searching ? 'Searching...' : 'Search'}
                </Button>
            </div>

            {error && (
                <p role="alert" className="text-xs text-danger-soft-content bg-danger-soft border border-danger-soft-content/30 rounded-lg px-3 py-2 mb-3">
                    {error}
                </p>
            )}

            {searched && !searching && results.length === 0 && (
                <p className="text-xs text-content-muted mb-3">No existing reservations found for that search</p>
            )}

            {results.length > 0 && (
                <div className="flex flex-col gap-1.5 mb-3">
                    {results.map(player => {
                        const eligible = isPremierLeagueEligible(player.team?.leagueId)
                        return (
                            <button
                                key={player.id}
                                onClick={() => onSelect(player)}
                                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors border ${
                                    eligible
                                        ? 'bg-surface border-line hover:bg-surface-sunken'
                                        : 'bg-warning border-warning-content/30 hover:bg-warning/70'
                                }`}
                            >
                                <div className="relative w-7 h-7 rounded-full overflow-hidden flex-shrink-0 bg-surface-sunken">
                                    {player.image_path && (
                                        <Image src={player.image_path} alt={player.display_name} fill className="object-contain" />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-content truncate">{player.display_name}</p>
                                    <p className="text-xs text-content-muted truncate">
                                        {player.team?.name ?? player.currentClubName ?? 'No club'}
                                        {!eligible && <span className="text-warning-content ml-1">- NA</span>}
                                    </p>
                                </div>
                            </button>
                        )
                    })}
                </div>
            )}

            {!showReserveForm ? (
                <button
                    onClick={() => setShowReserveForm(true)}
                    className={styles.linkButton}
                >
                    None of these - reserve a new player
                </button>
            ) : (
                <div className="border-t border-line pt-3 mt-1">
                    <p className="text-xs font-medium text-content mb-2">Reserve a new future transfer</p>
                    <div className="flex flex-col gap-2">
                        <TextInput 
                            aria-label="Player name"
                            value={reserveName}
                            onChange={e => setReserveName(e.target.value)}
                            placeholder="Player Name"
                        />
                        <TextInput 
                            aria-label="Current club"
                            value={reserveClub}
                            onChange={e => setReserveClub(e.target.value)}
                            placeholder="Current Club"
                        />
                        <div className="flex gap-2 justify-end">
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => setShowReserveForm(false)}
                                disabled={reserving}
                            >
                                Cancel
                            </Button>
                            <Button
                                size="sm"
                                onClick={handleReserve}
                                disabled={reserving}
                            >
                                {reserving ? 'Reserving...' : 'Reserve Player'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </Card>
    )
}