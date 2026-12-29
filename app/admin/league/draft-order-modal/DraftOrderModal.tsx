'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    moveEntry,
    toDraftOrder,
    type TeamInDraft
} from '@/app/admin/league/draft-order-modal/DraftOrderModal.helpers'
import styles from '@/app/admin/league/draft-order-modal/DraftOrderModal.module.css'
import sharedStyles from '@/app/admin/league/LeagueSettings.module.css'
import { Button } from '@/app/components/ui/Button'
import { Modal } from '@/app/components/ui/Modal'
import { ModalActions } from '@/app/components/ui/ModalActions'
import { Notice } from '@/app/components/ui/Notice'
import { postJson } from '@/lib/clientApi'

type Props = {
    league: { id: string; teams: TeamInDraft[] }
    onClose: () => void
}

export default function DraftOrderModal({ league, onClose}: Props) {
    const router = useRouter()
    const [order, setOrder] = useState(() => toDraftOrder(league.teams))
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function handleSave() {
        setSaving(true)
        setError(null)
        const result = await postJson('/api/admin/league/set-draft-order', {
            leagueId: league.id,
            orderedTeamIds: order.map(entry => entry.id),
        })
        setSaving(false)

        if (!result.ok) {
            setError(result.error)
            return
        }
        router.refresh()
        onClose()
    }

    return (
        <Modal
            open
            onClose={onClose}
            title="Set draft order"
            dismissable={!saving}
            footer={
                <ModalActions
                    onCancel={onClose}
                    onConfirm={handleSave}
                    confirmLabel="Save draft order"
                    busy={saving}
                    busyLabel="Saving..."
                />
            }
        >
            <p className={sharedStyles.modalIntro}>
                Order teams from the first pick to last pick. This sets each team&apos;s draft position, which seeds the waiver order before the season starts and breaks ties once standings begin.
            </p>
            <ol className="stacked-list mb-4">
                {order.map((entry, index) => (
                    <li key={entry.id} className={styles.row}>
                        <span className={styles.position}>{index + 1}</span>
                        <div className="fill-column">
                            <p className="item-title-truncated">{entry.name}</p>
                            <p className="item-detail-truncated">{entry.username}</p>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Move ${entry.name} up`}
                            disabled={index === 0}
                            onClick={() => setOrder(moveEntry(order, index, -1))}
                        >
                            ▲
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Move ${entry.name} down`}
                            disabled={index === order.length - 1}
                            onClick={() => setOrder(moveEntry(order, index, 1))}
                        >
                            ▼
                        </Button>
                    </li>
                ))}
            </ol>
            {error && <Notice tone="danger" role="alert">{error}</Notice>}
        </Modal>
    )
}
