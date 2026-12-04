'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { MAX_NON_IR_ROSTER, MIN_RAISE, minBidFor } from '@/lib/leagueRules'
import { Button } from '@/app/components/ui/Button'
import { ModalActions } from './ui/ModalActions'
import { Modal } from '@/app/components/ui/Modal'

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

            <div className="mb-3">
                <label className="mb-1 block text-xs text-content-muted">
                    Your bid {currentHighBid !== null && `(minimum ${minRequired.toString()}, or go all-in)`}
                </label>
                <div className="flex gap-2">
                    <input
                        type="number"
                        step={MIN_RAISE}
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        className="flex-1 rounded-lg border border-line bg-surface px-3 py-2 text-sm text-content focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                    <Button
                        variant="secondary"
                        className="px-3 text-xs whitespace-nowrap"
                        onClick={handleGoAllIn}
                    >
                        Go All-In
                    </Button>
                </div>
            </div>

            <p className="mb-1 text-xs text-content-muted">
                {rosterFull
                    ? 'Your roster is full - choose a player to drop if you win'
                    : 'Optionally choose a player to drop if you win. Leave blank to fill an empty roster spot'
                }
            </p>

            <select
                value={dropPlayerId}
                onChange={e => setDropPlayerId(e.target.value)}
                className="mb-4 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-content focus:outline-none focus:ring-1 focus:ring-ring"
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
            </select>

            {error && (
                <p className="rounded-lg border border-danger px-3 py-2 text-xs text-danger">
                    {error}
                </p>
            )}
        </Modal>
    )
}