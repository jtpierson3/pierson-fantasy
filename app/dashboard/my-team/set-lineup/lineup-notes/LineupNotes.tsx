import { useState } from 'react'
import { Button } from '@/app/components/ui/Button'
import { Card } from '@/app/components/ui/Card'
import { TextArea } from '@/app/components/ui/TextArea'
import { classNames } from '@/lib/classNames'
import styles from '@/app/dashboard/my-team/set-lineup/SetLineup.module.css'

type Props = {
    teamId: string
    initialNotes: string
    onSaved: (notes: string) => void
}

export default function LineupNotes({teamId, initialNotes, onSaved}: Props) {
    const [notes, setNotes] = useState(initialNotes)
    const [savingNotes, setSavingNotes] = useState(false)
    const [notesDirty, setNotesDirty] = useState(false)
    const [notesError, setNotesError] = useState<string | null>(null)

    const saveNotes = async () => {
        setSavingNotes(true)
        setNotesError(null)
        try{
            const response = await fetch('/api/my-team/notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fantasyTeamId: teamId, notes }),
            })
            if (!response.ok) throw new Error('Failed to save notes')
            setNotesDirty(false)
            onSaved(notes)
        } catch (error) {
            setNotesError('Failed to save - try again')
            console.error('Save Notes Error:', error)
        } finally {
            setSavingNotes(false)
        }
    }

    return (
        <Card padding="none" className={styles.stackedCard}>
            <div className={styles.panelHeader}>
                <p className="section-label">Notes</p>
                {notesDirty && (
                    <Button size="sm" onClick={saveNotes} disabled={savingNotes}>
                        {savingNotes ? 'Saving...' : 'Save'}
                    </Button>
                )}
            </div>
            <TextArea
                aria-label="Lineup notes"
                value={notes}
                onChange={event => {
                    setNotes(event.target.value)
                    setNotesDirty(true)
                }}
                placeholder="Jot down notes about your lineup - injuries to watch, players to consider swapping in..."
                rows={4}
                className="w-full resize-none rounded-none border-0"
            />
            {notesError && (
                <p role="alert" className={classNames(styles.errorText, 'px-3 pb-2')}>{notesError}</p>
            )}
        </Card>
    )
}
