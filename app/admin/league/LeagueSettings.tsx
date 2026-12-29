'use client'

import { useState } from 'react'
import ConfirmDialog from '@/app/components/ConfirmDialog'
import { useConfirmAction } from '@/app/hooks/useConfirmAction'
import { postJson } from '@/lib/clientApi'
import AddMemberModal from '@/app/admin/league/add-member-modal/AddMemberModal'
import DraftOrderModal from '@/app/admin/league/draft-order-modal/DraftOrderModal'
import LeagueFormModal from '@/app/admin/league/league-form-modal/LeagueFormModal'
import LeagueCard from '@/app/admin/league/league-card/LeagueCard'
import type { League, LeagueMember, User } from '@/app/admin/league/leagueTypes'
import { Button } from '@/app/components/ui/Button'
import { Card } from '@/app/components/ui/Card'

type Props = {
    adminLeagues: League[]
    allLeagues: League[]
    allUsers: User[]
    currentUserId: string
    isSiteAdmin: boolean
}

export default function LeagueSettings({
    adminLeagues,
    allLeagues,
    allUsers,
    currentUserId,
    isSiteAdmin,
}: Props) {
    const [showAllLeagues, setShowAllLeagues] = useState(false)
    const [showCreateLeague, setShowCreateLeague] = useState(false)
    const [editingLeague, setEditingLeague] = useState<League | null>(null)
    const { ask: askConfirm, dialogProps: confirmDialogProps } = useConfirmAction()
    const [addingMemberTo, setAddingMemberTo] = useState<League | null>(null)

    const displayedLeagues = showAllLeagues ? allLeagues : adminLeagues

    function handleRemoveMember(league: League, member: LeagueMember) {
        askConfirm({
            title: 'Remove from league',
            message: `Are you sure you want to remove ${member.user.username} from ${league.name}?`,
            confirmLabel: 'Remove',
            action: () => postJson('/api/admin/users/remove-from-league', {
                userId: member.user.id,
                leagueId: league.id,
            }),
        })
    }

    function handleToggleAdmin(member: LeagueMember) {
        const promoting = !member.isAdmin
        askConfirm({
            title: promoting ? 'Make league admin' : 'Remove league admin',
            message: promoting
                ? `Make ${member.user.username} a league admin? They will be able to manage league settings and users.`
                : `Remove league admin access from ${member.user.username}`,
            confirmLabel: promoting ? 'Make admin' : 'Remove admin',
            action: () => postJson('/api/admin/league/toggle-admin', {
                memberId: member.id,
                isAdmin: promoting,
            }),
        })
    }

    function handleDeleteLeague(league: League) {
        askConfirm({
            title: 'Delete league',
            message: `Are you sure you want to permanently delete ${league.name}? This will delete all teams, matchups, and gameweeks. This cannot be undone.`,
            confirmLabel: 'Delete permanently',
            action: () => postJson('/api/admin/league/delete', { leagueId: league.id })
        })
    }

    function handleGenerateSchedule(league: League) {
        askConfirm({
            title: 'Generate season schedule',
            message: `This will generate a 38 week round-robin schedule for ${league.name} with ${league.teams.length} teams. This can only be done once. Are you sure?`,
            confirmLabel: 'Generate schedule',
            action: () => postJson('/api/admin/league/generate-schedule', { leagueId: league.id }),
        })
    }

    // Set Draft Order
    const [showDraftOrder, setShowDraftOrder] = useState<League | null>(null)

    function handleToggleDraftComplete(league: League) {
        const label = league.draftComplete ? 'Reopen draft' : 'Complete draft'
        askConfirm({
            title: label,
            message: league.draftComplete
                ? `Mark the draft as not yet complete for ${league.name}? This will switch the Players browser back to instant-add mode.`
                : `Mark the draft as complete for ${league.name}? This will switch the Players browser to waiver claims for all users going forward.`,
            confirmLabel: label,
            action: () => postJson('/api/admin/league/toggle-draft-complete', {
                leagueId: league.id,
                draftComplete: !league.draftComplete,
            }),
        })
    }

    return (
        <div>
            <div className="split-row mb-6">
                <div>
                    <h1 className="text-xl font-medium text-content">League Settings</h1>
                    <p className="muted-text mt-1">{showAllLeagues ? 'All Leagues' : 'Your Leagues'}</p>
                </div>
                {isSiteAdmin && (
                    <div className="inline-row">
                        <Button size="sm" onClick={() => setShowCreateLeague(true)}>
                            + Create League
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => setShowAllLeagues(previous => !previous)}>
                            {showAllLeagues ? 'My leagues' : 'All leagues'}
                        </Button>
                    </div>
                )}
            </div>

            <div className="flex flex-col gap-6">
                {displayedLeagues.length === 0 && (
                    <Card padding="lg" className="muted-text text-center">No leagues found.</Card>
                )}
                {displayedLeagues.map(league => (
                    <LeagueCard
                        key={league.id}
                        league={league}
                        currentUserId={currentUserId}
                        isSiteAdmin={isSiteAdmin}
                        onEdit={() => setEditingLeague(league)}
                        onAddMember={() => setAddingMemberTo(league)}
                        onSetDraftOrder={() => setShowDraftOrder(league)}
                        onToggleDraft={() => handleToggleDraftComplete(league)}
                        onGenerateSchedule={() => handleGenerateSchedule(league)}
                        onDelete={() => handleDeleteLeague(league)}
                        onToggleAdmin={handleToggleAdmin}
                        onRemoveMember={member => handleRemoveMember(league, member)}
                    />
                ))}
            </div>  

            {showCreateLeague && <LeagueFormModal onClose={() => setShowCreateLeague(false)} />}

            {editingLeague && (
                <LeagueFormModal league={editingLeague} onClose={() => setEditingLeague(null)} />
            )}

            {addingMemberTo && (
                <AddMemberModal league={addingMemberTo} users={allUsers} onClose={() => setAddingMemberTo(null)} />
            )}

            {/* SHOW DRAFT ORDER MODAL */}
            {showDraftOrder && (
                <DraftOrderModal league={showDraftOrder} onClose={() => setShowDraftOrder(null)} />
            )}

            <ConfirmDialog {...confirmDialogProps} />
        </div>
    )
}