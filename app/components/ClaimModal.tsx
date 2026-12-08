'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { MAX_NON_IR_ROSTER } from '@/lib/leagueRules'
import { ModalActions } from '@/app/components/ui/ModalActions'
import { Modal } from '@/app/components/ui/Modal'
import { Field } from '@/app/components/ui/Field'
import { Select } from '@/app/components/ui/Select'

type RosterPlayer = {
    id: string
    playerId: number
    rosterSlot: string
    player: { display_name: string }
}

type Props = {
    playerId: number
    playerName: string
    fantasyTeamId: string
    rosterPlayers: RosterPlayer[]
    onClose: () => void
}

export default function ClaimModal({
    playerId,
    playerName,
    fantasyTeamId,
    rosterPlayers,
    onClose,
}: Props) {
    const router = useRouter()
    const [dropPlayerId, setDropPlayerId] = useState('')
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const nonIrCount = rosterPlayers.filter(p => p.rosterSlot !== 'IR').length
    const rosterFull = nonIrCount >= MAX_NON_IR_ROSTER

    const handleSubmit = useCallback(async () => {
        if (rosterFull && !dropPlayerId) {
            setError('Your roster is full - select a player to drop')
            return
        }

        setSaving(true)
        setError(null)

        try {
            const res = await fetch('/api/waivers/claim', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fantasyTeamId,
                    playerToAddId: playerId,
                    playerToDropId: dropPlayerId ? parseInt(dropPlayerId) : null
                })
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error ?? 'Failed to submit claim')
            router.refresh()
            onClose()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to submit claim')
        } finally {
            setSaving(false)
        }
    }, [rosterFull, dropPlayerId, fantasyTeamId, playerId, router, onClose])

    return (
        <Modal
            open
            onClose={onClose}
            title={`Claim ${playerName}`}
            size="sm"
            dismissable={!saving}
            footer={
                <ModalActions
                    onCancel={onClose}
                    onConfirm={handleSubmit}
                    confirmLabel="Submit Claim"
                    busyLabel="Submitting..."
                    busy={saving}
                    confirmDisabled={rosterFull && !dropPlayerId}
                />
            }
        >
            <Field
                label="Player to drop"
                hint={rosterFull
                    ? 'Your roster is full. Select a player to drop if this claim is processed'
                    : 'Optionally choose a player to drop if this claim is processed. Leave it blank to just fill the empty roster slot.'
                }
            >
                <Select
                    value={dropPlayerId}
                    onChange={e => setDropPlayerId(e.target.value)}
                    className="w-full"
                >
                    <option value="">Select a player to drop...</option>
                    {rosterPlayers
                        .filter(p => p.rosterSlot !== 'IR')
                        .map(p => (
                            <option key={p.id} value={p.playerId}>
                                {p.player.display_name}
                            </option>
                        ))}
                </Select>
            </Field>

            {error && (
                <p role="alert" className="text-xs text-danger">
                    {error}
                </p>
            )}
        </Modal>
    )
}