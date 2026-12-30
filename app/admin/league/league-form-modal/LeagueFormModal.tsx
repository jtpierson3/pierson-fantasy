'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Field } from '@/app/components/ui/Field'
import { Modal } from '@/app/components/ui/Modal'
import { ModalActions } from '@/app/components/ui/ModalActions'
import { Notice } from '@/app/components/ui/Notice'
import { TextArea } from '@/app/components/ui/TextArea'
import { TextInput } from '@/app/components/ui/TextInput'
import { postJson } from '@/lib/clientApi'
import styles from '@/app/admin/league/LeagueSettings.module.css'

type Props = {
    league?: { id: string; name: string; description: string | null }
    onClose: () => void
}

export default function LeagueFormModal({ league, onClose }: Props) {
    const router = useRouter()
    const [name, setName] = useState(league?.name ?? '')
    const [description, setDescription] = useState(league?.description ?? '')
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function handleSubmit() {
        if (!name) {
            setError('League name is required')
            return
        }
        setSaving(true)
        setError(null)
        const result = league
            ? await postJson('/api/admin/league/update', { leagueId: league.id, name, description })
            : await postJson('/api/admin/league/create', { name, description })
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
            title={league ? 'Edit league' : 'Create league'}
            dismissable={!saving}
            footer={
                <ModalActions
                    onCancel={onClose}
                    onConfirm={handleSubmit}
                    confirmLabel={league ? 'Save changes' : 'Create league'}
                    busy={saving}
                    busyLabel={league ? 'Saving...' : 'Creating...'}
                />
            }
        >
            <p className={styles.modalIntro}>
                {league ? 'Update league details.' : 'You will be automatically added as a league admin.'}
            </p>
            <Field label="League name">
                <TextInput
                    className="w-full"
                    value={name}
                    onChange={event => setName(event.target.value)}
                    placeholder="My Fantasy League"
                />
            </Field>
            <Field label="Description" hint="Optional">
                <TextArea
                    className="w-full resize-none"
                    rows={3}
                    value={description}
                    onChange={event => setDescription(event.target.value)}
                    placeholder="A brief description of your league"
                />
            </Field>
            {error && <Notice tone="danger" role="alert">{error}</Notice>}
        </Modal>
    )
}
