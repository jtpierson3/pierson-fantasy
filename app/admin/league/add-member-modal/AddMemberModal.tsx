'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { getAddableUsers } from '@/app/admin/league/add-member-modal/AddMemberModal.helpers'
import { Field } from '@/app/components/ui/Field'
import { Modal } from '@/app/components/ui/Modal'
import { ModalActions } from '@/app/components/ui/ModalActions'
import { Notice } from '@/app/components/ui/Notice'
import { Select } from '@/app/components/ui/Select'
import { postJson } from '@/lib/clientApi'
import styles from '@/app/admin/league/LeagueSettings.module.css'

type Props = {
    league: { id: string; members: { user: { id: string } }[] }
    users: { id: string; username: string; email: string }[]
    onClose: () => void
}

export default function AddMemberModal({ league, users, onClose }: Props) {
    const router = useRouter()
    const [userId, setUserId] = useState('')
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function handleSubmit() {
        if (!userId) {
            setError('Please select a user')
            return
        }
        setSaving(true)
        setError(null)
        const result = await postJson('/api/admin/league/add-member', { leagueId: league.id, userId })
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
            title="Add member"
            dismissable={!saving}
            footer={
                <ModalActions
                    onCancel={onClose}
                    onConfirm={handleSubmit}
                    confirmLabel="Add member"
                    busy={saving}
                    busyLabel="Adding..."
                />
            }
        >
            <p className={styles.modalIntro}>Add an existing site user to this league.</p>
            <Field label="Select user">
                <Select className="w-full" value={userId} onChange={event => setUserId(event.target.value)}>
                    <option value="">Select a user...</option>
                    {getAddableUsers(users, league.members).map(user => (
                        <option key={user.id} value={user.id}>
                            {user.username} ({user.email})
                        </option>
                    ))}
                </Select>
            </Field>
            {error && <Notice tone="danger" role="alert">{error}</Notice>}
        </Modal>
    )
}
