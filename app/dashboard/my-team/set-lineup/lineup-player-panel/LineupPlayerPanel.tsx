import { useState } from 'react'
import { Button } from '@/app/components/ui/Button'
import { Card } from '@/app/components/ui/Card'
import { Field } from '@/app/components/ui/Field'
import { Select } from '@/app/components/ui/Select'
import { isEligible } from '@/app/dashboard/my-team/set-lineup/SetLineup.helpers'
import styles from '@/app/dashboard/my-team/set-lineup/SetLineup.module.css'
import type { PlayerWithDetails } from '@/app/dashboard/my-team/types'
import { getFormationSlots, type Formation } from '@/lib/formations'
import { MAX_SUBS } from '@/lib/leagueRules'

type Props = {
    rosterPlayer: PlayerWithDetails
    players: PlayerWithDetails[]
    formation: Formation
    isSidelined: boolean
    onMove: (playerId: string, targetSlot: string, replaceId?: string, slotIndex?: number) => void
    onClose: () => void
    onDrop: () => void
    dropPending: boolean
    dropError: string | null
}

export default function LineupPlayerPanel({
    rosterPlayer,
    players,
    formation,
    isSidelined,
    onMove,
    onClose,
    onDrop,
    dropPending,
    dropError,
}: Props) {
    const [targetSlot, setTargetSlot] = useState('')
    const [replaceId, setReplaceId] = useState('')
    const [targetSlotIndex, setTargetSlotIndex] = useState(0)

    const eligible = isEligible(rosterPlayer)
    const starters = players.filter(player => player.rosterSlot === 'STARTER')
    const subs = players
        .filter(player => player.rosterSlot === 'SUB')
        .sort((first, second) => first.slotOrder - second.slotOrder)

    const startersFull = targetSlot === 'STARTER' && starters.length >= getFormationSlots(formation).length
    const subsFull = targetSlot === 'SUB' && subs.length >= MAX_SUBS
    const replaceOptions = startersFull ? starters : subsFull ? subs : null
    const canConfirm = targetSlot !== '' && (replaceOptions === null || replaceId !== '')

    function handleTargetChange(nextTargetSlot: string) {
        setTargetSlot(nextTargetSlot)
        setReplaceId('')
        if (nextTargetSlot !== 'STARTER') return

        const usedIndices = new Set(starters.map(player => player.slotOrder))
        const openIndex = getFormationSlots(formation).findIndex((_, index) => !usedIndices.has(index))
        setTargetSlotIndex(openIndex === -1 ? 0 : openIndex)
    }

    function handleConfirm() {
        onMove(
            rosterPlayer.id,
            targetSlot,
            replaceId || undefined,
            targetSlot === 'STARTER' ? targetSlotIndex : undefined
        )
        onClose()
    }

    return (
        <Card padding="none" className="w-64 flex-shrink-0 overflow-hidden">
            <div className={styles.panelHeader}>
                <p className="text-sm font-medium text-content">{rosterPlayer.player.display_name}</p>
                <Button variant="ghost" size="sm" aria-label="Close" onClick={onClose}>
                    X
                </Button>
            </div>

            <div className="p-3 flex flex-col gap-2">
                <Field label="Move to">
                    <Select value={targetSlot} onChange={event => handleTargetChange(event.target.value)}>
                        <option value="">Select slot...</option>
                        {eligible && rosterPlayer.rosterSlot !== 'STARTER' && <option value="STARTER">Starter</option>}
                        {eligible && rosterPlayer.rosterSlot !== 'SUB' && <option value="SUB">Sub</option>}
                        {rosterPlayer.rosterSlot !== 'RESERVE' && <option value="RESERVE">Reserve</option>}
                        {eligible && rosterPlayer.rosterSlot !== 'IR' && isSidelined && <option value="IR">IR</option>}
                    </Select>
                </Field>

                {replaceOptions && (
                    <Field label={startersFull ? 'Replace Starter' : 'Replace Sub'}>
                        <Select value={replaceId} onChange={event => setReplaceId(event.target.value)}>
                            <option value="">Select player...</option>
                            {replaceOptions
                                .filter(player => player.id !== rosterPlayer.id)
                                .map(player => (
                                    <option key={player.id} value={player.id}>
                                        {player.player.display_name}
                                    </option>
                                ))}
                        </Select>
                    </Field>
                )}

                <Button className="w-full" onClick={handleConfirm} disabled={!canConfirm}>
                    Confirm
                </Button>

                <Button variant="danger" onClick={onDrop} disabled={dropPending} className="w-full">
                    {dropPending ? 'Dropping...' : 'Drop Player'}
                </Button>
                {dropError && <p role="alert" className="text-xs text-danger">{dropError}</p>}
            </div>
        </Card>
    )
}
