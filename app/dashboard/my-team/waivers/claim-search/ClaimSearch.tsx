import { useState, useEffect } from 'react'
import ClaimModal from '@/app/components/ClaimModal'
import FuturePlayerSearch from '@/app/components/future-player-search/FuturePlayerSearch'
import { Avatar } from '@/app/components/ui/Avatar'
import { Button } from '@/app/components/ui/Button'
import { Card } from '@/app/components/ui/Card'
import { TextInput } from '@/app/components/ui/TextInput'
import type { FantasyTeamWithPlayers } from '@/app/dashboard/my-team/types'
import styles from '@/app/dashboard/my-team/waivers/Waivers.module.css'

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
            <h2 className={styles.sectionHeading}>Submit a Claim</h2>
            <TextInput
                aria-label="Search for a player"
                placeholder="Search for a player..."
                value={search}
                onChange={event => setSearch(event.target.value)}
                className="w-full"
            />

            {searching && <p className="item-detail mt-2">Searching...</p>}

            {results.length > 0 && (
                <Card padding="none" className="mt-2 overflow-hidden">
                    {results.map(player => (
                        <div
                            key={player.id}
                            className={styles.resultRow}
                        >
                            <div className="inline-row">
                                <Avatar src={player.image_path} alt={player.display_name} size="small" />
                                <div>
                                    <p className="item-title">{player.display_name}</p>
                                    <p className="item-detail">{player.team?.name ?? '-'}</p>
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
