'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import styles from '@/app/admin/league/LeagueSettings.module.css'
import type { League, LeagueMember } from '@/app/admin/league/leagueTypes'
import MemberRow from '@/app/admin/league/member-row/MemberRow'
import { Badge } from '@/app/components/ui/Badge'
import { Button, buttonVariants } from '@/app/components/ui/Button'
import { Card } from '@/app/components/ui/Card'
import { classNames } from '@/lib/classNames'
import { postJson } from '@/lib/clientApi'

type Props = {
    league: League
    currentUserId: string
    isSiteAdmin: boolean
    onEdit: () => void
    onAddMember: () => void
    onSetDraftOrder: () => void
    onToggleDraft: () => void
    onGenerateSchedule: () => void
    onDelete: () => void
    onToggleAdmin: (member: LeagueMember) => void
    onRemoveMember: (member: LeagueMember) => void
}

export default function LeagueCard({
    league,
    currentUserId,
    isSiteAdmin,
    onEdit,
    onAddMember,
    onSetDraftOrder,
    onToggleDraft,
    onGenerateSchedule,
    onDelete,
    onToggleAdmin,
    onRemoveMember,
}: Props) {
    const router = useRouter()
    const [syncing, setSyncing] = useState(false)
    const [syncResult, setSyncResult] = useState<string | null>(null)

    async function handleSyncDates() {
        setSyncing(true)
        setSyncResult(null)
        const result = await postJson<{ updated: number; skipped: number; total: number; }>(
            '/api/admin/league/sync-gameweek-dates',
            { leagueId: league.id }
        )
        setSyncing(false)

        if(!result.ok) {
            setSyncResult(result.error)
            return
        }
        const { updated, skipped, total } = result.data
        setSyncResult(`Updated ${updated}, skipped ${skipped} of ${total} gameweeks`)
        router.refresh()
    }

    return(
        <Card padding="none" className="overflow-hidden">
            <div className={styles.cardHeader}>
                <div>
                    <h2 className="item-title">{league.name}</h2>
                    {league.description && <p className="item-detail">{league.description}</p>}
                    <p className="item-detail">
                        {league.members.length} members - {league.teams.length} teams
                    </p>
                    <div className="inline-row mt-1">
                        <Badge variant={league.draftComplete ? 'success' : 'neutral'}>
                            {league.draftComplete ? 'Draft complete' : 'Draft open'}
                        </Badge>
                        <Badge variant={league.scheduleGenerated ? 'success' : 'neutral'}>
                            {league.scheduleGenerated ? 'Schedule generated' : 'No schedule'}
                        </Badge>
                    </div>
                </div>

                <div className={styles.memberActions}>
                    <Link
                        href={`/admin/league/${league.id}/matchups`}
                        className={classNames(buttonVariants({ variant: 'secondary', size: 'sm' }))}
                    >
                        Matchups
                    </Link>
                    <Button variant="secondary" size="sm" onClick={handleSyncDates} disabled={syncing}>
                        {syncing ? 'Syncing...' : 'Sync gameweek dates'}
                    </Button>
                    <Button variant="secondary" size="sm" onClick={onToggleDraft}>
                        {league.draftComplete ? 'Reopen draft' : 'Mark draft complete'}
                    </Button>
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={onSetDraftOrder}
                        disabled={league.teams.length < 1}
                    >
                        Set draft order
                    </Button>
                    {!league.scheduleGenerated && (
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={onGenerateSchedule}
                            disabled={league.teams.length < 2}
                            title={league.teams.length < 2 ? 'Need at least 2 teams' : 'Generate the 38-week schedule'}
                        >
                            Generate schedule
                        </Button>
                    )}
                    <Button variant="secondary" size="sm" onClick={onAddMember}>
                        + Add member
                    </Button>
                    <Button variant="secondary" size="sm" onClick={onEdit}>
                        Edit
                    </Button>
                    {isSiteAdmin && (
                        <Button variant="danger" size="sm" onClick={onDelete}>
                            Delete
                        </Button>
                    )}
                </div>
            </div>

            {syncResult && <p className="item-detail px-4 py-2" role="status">{syncResult}</p>}

            <div className={classNames(styles.memberGrid, styles.columnHeadings, 'section-label')}>
                <div className="col-span-3">Username</div>
                <div className="col-span-4">Email</div>
                <div className="col-span-2">Role</div>
                <div className="col-span-3 text-right">Actions</div>
            </div>

            {league.members.map(member => (
                <MemberRow
                    key={member.id}
                    member={member}
                    isCurrentUser={member.user.id === currentUserId}
                    isSiteAdmin={isSiteAdmin}
                    onToggleAdmin={() => onToggleAdmin(member)}
                    onRemove={() => onRemoveMember(member)}
                />
            ))}
        </Card>
    )
}
