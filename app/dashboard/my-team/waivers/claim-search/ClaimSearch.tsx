import { useState, useEffect } from 'react'
import Image from 'next/image'
import ClaimModal from '@/app/components/ClaimModal'
import FuturePlayerSearch from '@/app/components/future-player-search/FuturePlayerSearch'
import { Button } from '@/app/components/ui/Button'
import { Card } from '@/app/components/ui/Card'
import { TextInput } from '@/app/components/ui/TextInput'
import type { FantasyTeamWithPlayers } from '@/app/dashboard/my-team/types'

type SearchPlayer = {
    id: number
    display_name: string
    image_path: string | null
    team: { name: string } | null
}

type Props = {
    team: FantasyTeamWithPlayers
}

export default function ClaimSearch({ team }: Props) {
    const [search, setSearch] = useState('')
    const [results, setResults] = useState<SearchPlayer[]>([])
    const [searching, setSearching] = useState(false)
    const [claimingPlayer, setClaimingPlayer] = useState<SearchPlayer | null>(null)

    useEffect(() => {
        const timeout = setTimeout(async () => {
            if (search.length < 2) {
                setResults([])
                return
            }
            setSearching(true)
            try {
                const response = await fetch(
                    `/api/waivers/serach-players?q=${encodeURIComponent(search)}&fantasyLeagueId=${team.fantasyLeagueId}`
                )
                const data = await response.json()
                setResults(data.players ?? [])
            } catch {
                // handle error
            } finally {
                setSearching(false)
            }
        }, 300)
        return () => clearTimeout(timeout)
    }, [search, team.fantasyLeagueId])

    function closeClaimModal() {
        setClaimingPlayer(null)
        setSearch('')
        setResults([])
    }

    return (
        <div>
            <h2 className="text-sm font-medium text-content mb-2">Submit a Claim</h2>
            <TextInput
                aria-label="Search for a player"
                placeholder="Search for a player..."
                value={search}
                onChange={event => setSearch(event.target.value)}
                className="w-full"
            />

            {searching && <p className="text-xs text-content-muted mt-2">Searching...</p>}

            {results.length > 0 && (
                <Card padding="none" className="mt-2 overflow-hidden">
                    {results.map(player => (
                        <div
                            key={player.id}
                            className="flex items-center justify-between px-3 py-2 border-b border-line last:border-0 hover:bg-surface-sunken"
                        >
                            <div className="flex items-center gap-2">
                                <div className="relative w-7 h-7 rounded-full overflow-hidden flex-shrink-0 bg-surface-sunken">
                                    {player.image_path && (
                                        <Image src={player.image_path} alt={player.display_name} fill className="object-contain" />
                                    )}
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-content">{player.display_name}</p>
                                    <p className="text-xs text-content-muted">{player.team?.name ?? '-'}</p>
                                </div>
                            </div>
                            <Button size="sm" onClick={() => setClaimingPlayer(player)}>Claim</Button>
                        </div>
                    ))}
                </Card>
            )}

            {search.length >= 2 && !searching && results.length === 0 && (
                <div className="mt-3">
                    <FuturePlayerSearch onSelect={player => setClaimingPlayer(player)} />
                </div>
            )}

            {claimingPlayer && (
                <ClaimModal
                    playerId={claimingPlayer.id}
                    playerName={claimingPlayer.display_name}
                    fantasyTeamId={team.id}
                    rosterPlayers={team.players}
                    onClose={closeClaimModal}
                />
            )}
        </div>
    )
}
