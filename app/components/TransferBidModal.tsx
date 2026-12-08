'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { MAX_NON_IR_ROSTER, MIN_RAISE, minBidFor } from '@/lib/leagueRules'
import { Button } from '@/app/components/ui/Button'
import { ModalActions } from './ui/ModalActions'
import { Modal } from '@/app/components/ui/Modal'
import { Field } from '@/app/components/ui/Field'
import { Select } from '@/app/components/ui/Select'
import { TextInput } from '@/app/components/ui/TextInput'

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
    availableFunds: number
    currentHighBid: number | null
    existingBidAmount: number | null
    onClose: () => void
}

export default function TransferBidModal({
    playerId,
    playerName,
    fantasyTeamId,
    rosterPlayers,
    availableFunds,
    currentHighBid,
    existingBidAmount,
    onClose,
}: Props) {
    const router = useRouter()
    const [amount, setAmount] = useState(
        existingBidAmount?.toString() ?? (currentHighBid? '' : minBidFor(null).toString())
    )
    const [dropPlayerId, setDropPlayerId] = useState('')
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const nonIrCount = rosterPlayers.filter(p => p.rosterSlot !== 'IR').length
    const rosterFull = nonIrCount >= MAX_NON_IR_ROSTER

    const minRequired = minBidFor(currentHighBid)

    const handleGoAllIn = useCallback(() => {
        setAmount(availableFunds.toString())
    }, [availableFunds])

    const handleSubmit = useCallback(async () => {
        const numericAmount = parseFloat(amount)
        if (!numericAmount || numericAmount <= 0) {
            setError('Enter a valid bid amount')
            return
        }
        if (rosterFull && !dropPlayerId) {
            setError('Your roster is full - select a player to drop')
            return
        }
        setSaving(true)
        setError(null)
        try {
            const res = await fetch('/api/transfer-bids/place', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fantasyTeamId,
                    playerId,
                    amount: numericAmount,
                    playerToDropId: dropPlayerId ? parseInt(dropPlayerId) : null
                })
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error ?? 'Failed to place bid')
            router.refresh()
            onClose()
        } catch (err) {
            setError(err instanceof Error ? err.message: 'Failed to place bid')
        } finally {
            setSaving(false)
        }
    }, [amount, rosterFull, dropPlayerId, fantasyTeamId, playerId, router, onClose])

    const bidLabel = currentHighBid !== null
        ? `Your bid (minimum ${minRequired}, or go all-in)`
        : 'Your bid'

    return (
        <Modal
            open
            onClose={onClose}
            title={`Bid on ${playerName}`}
            size="sm"
            dismissable={!saving}
            footer={
                <ModalActions
                    onCancel={onClose}
                    onConfirm={handleSubmit}
                    confirmLabel="Place Bid"
                    busyLabel="Placing Bid..."
                    busy={saving}
                />
            }
        >
            <p className="mb-4 text-sm text-content-muted">
                Available funds: ${availableFunds.toString()}
                {currentHighBid !== null && (
                    <> - Current High Bid: ${currentHighBid.toString()}</>
                )}
            </p>

            <Field
                label={bidLabel}
            >
                <div className="flex gap-2">
                    <TextInput
                        type="number"
                        step={MIN_RAISE}
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        className="flex-1"
                    />
                    <Button
                        variant="secondary"
                        className="px-3 text-xs whitespace-nowrap"
                        onClick={handleGoAllIn}
                    >
                        Go All-In
                    </Button>
                </div>
            </Field>

            <Field
                label="Player to drop"
                hint={rosterFull
                    ? 'Your roster is full - choose a player to drop if you win'
                    : 'Optionally choose a player to drop if you win. Leave blank to fill an empty roster spot'
                }
            >
                <Select
                    value={dropPlayerId}
                    onChange={e => setDropPlayerId(e.target.value)}
                    className="w-full"
                >
                    <option value="">
                        {rosterFull ? 'Select a player to drop if you win...' : 'No player to drop'}
                    </option>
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
