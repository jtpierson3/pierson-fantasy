'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import ConfirmDialog from '@/app/components/ConfirmDialog'
import { useConfirmAction } from '@/app/hooks/useConfirmAction'
import { postJson } from '@/lib/clientApi'
import AddMemberModal from '@/app/admin/league/add-member-modal/AddMemberModal'
import DraftOrderModal from '@/app/admin/league/draft-order-modal/DraftOrderModal'
import LeagueFormModal from '@/app/admin/league/league-form-modal/LeagueFormModal'

type User = {
    id: string
    username: string
    email: string
    isSiteAdmin: boolean
}

type LeagueMember = {
    id: string
    isAdmin: boolean
    user: User
}

type TeamWithUser = {
    id: string
    name: string
    user: { username: string }
    draftPosition: number | null
}

type League = {
    id: string
    name: string
    description: string | null
    scheduleGenerated: boolean
    draftComplete: boolean
    members: LeagueMember[]
    teams: TeamWithUser[]
}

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
    const router = useRouter()
    const [showAllLeagues, setShowAllLeagues] = useState(false)
    const [showCreateLeague, setShowCreateLeague] = useState(false)
    const [editingLeague, setEditingLeague] = useState<League | null>(null)
    const { ask: askConfirm, dialogProps: confirmDialogProps } = useConfirmAction()
    const [addingMemberTo, setAddingMemberTo] = useState<League | null>(null)

    const displayedLeagues = showAllLeagues ? allLeagues : adminLeagues

    // Syncing Schedule
    const [syncingDates, setSyncingDates] = useState<string | null>(null)
    const [syncDatesResult, setSyncDatesResult] = useState<string | null>(null)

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

    const handleSyncGameweekDates = useCallback(async (league: League) => {
        setSyncingDates(league.id)
        setSyncDatesResult(null)
        try {
            const res = await fetch('/api/admin/league/sync-gameweek-dates', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ leagueId: league.id })
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error ?? 'Failed to sync gameweek dates')
            setSyncDatesResult(`Updated ${data.updated}, skipped ${data.skipped} of ${data.total} gameweeks`)
            router.refresh()
        } catch (err) {
            setSyncDatesResult(err instanceof Error ? err.message : 'Failed to sync games')
        } finally {
            setSyncingDates(null)
        }
    }, [router])

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-xl font-medium text-white">League Settings</h1>
                    <p className="text-sm text-gray-400 mt-1">
                        {showAllLeagues ? 'All Leagues' : 'Your Leagues'}
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    {isSiteAdmin && (
                        <button
                            onClick={() => setShowCreateLeague(true)}
                            className="px-4 py-2 text-sm rounded-lg bg-green-700 text-white hover:bg-green-600 transition-colors font-medium"
                        >
                            + Create League
                        </button>
                    )}
                    {isSiteAdmin && (
                        <button
                            onClick={() => setShowAllLeagues(prev => !prev)}
                            className={`px-4 py-2 text-sm rounded-lg border transition-colors ${
                                showAllLeagues
                                    ? 'bg-green-900 border-green-700 text-green-400'
                                    : 'border-gray-700 text-gray-400 hover:text-white hover:border-gray-600'
                            }`}
                        >
                            {showAllLeagues ? 'My Leagues' : 'All Leagues'}
                        </button>
                    )}
                </div>
            </div>

            {/* Leagues */}
            <div className="flex flex-col gap-6">
                {displayedLeagues.length === 0 && (
                    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center">
                        <p className="text-sm text-gray-400">No leagues found.</p>
                    </div>
                )}

                {displayedLeagues.map(league => (
                    <div key={league.id} className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
                        {/* League Header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
                            <div>
                                <h2 className="text-sm font-medium text-white">{league.name}</h2>
                                {league.description && (
                                    <p className="text-xs text-gray-400 mt-0.5">{league.description}</p>
                                )}
                                <p className="text-xs text-gray-500 mt-0.5">
                                    {league.members.length} members - {league.teams.length} teams
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Link
                                    href={`/admin/league/${league.id}/matchups`}
                                    className="px-3 py-1.5 text-xs rounded-lg bg-purple-900/30 text-purple-400 hover:bg-purple-900/60 border border-purple-800 transition-colors"
                                >
                                    Matchups
                                </Link>
                                <button
                                    onClick={() => handleSyncGameweekDates(league)}
                                    disabled={syncingDates === league.id}
                                    className="px-3 py-1.5 text-xs rounded-lg bg-blue-900/30 text-blue-400 hover:bg-blue-900/60 border border-blue-800 transition-colors disabled:opacity-50"
                                >
                                    {syncingDates === league.id ? 'Syncing...' : 'Sync Gameweek Dates' }
                                </button>
                                <button
                                    onClick={() => handleToggleDraftComplete(league)}
                                    className={`px-3 py-1.5 text-xs rounded-lg border transition-colors disabled:opacity-50 ${
                                        league.draftComplete
                                            ? 'bg-green-900/30 text-green-400 border-green-800 hover:bg-green-900/60'
                                            : 'bg-orange-900/30 text-orange-400 border-orange-800 hover:bg-orange-900/60'
                                    }`}
                                >
                                    {league.draftComplete ? 'Draft Cmomplete' : 'Mark Draft Complete'}
                                </button>
                                <button
                                    onClick={() => setShowDraftOrder(league)}
                                    disabled={league.teams.length < 1}
                                    className="px-3 py-1.5 text-xs rounded-lg bg-yellow-900/30 text-yellow-400 hover:bg-yellow-900/60 border border-yellow-800 transition-colors disabled:opacity-50"
                                >
                                    Set Draft Order
                                </button>
                                <button
                                    onClick={() => handleGenerateSchedule(league)}
                                    disabled={league.scheduleGenerated || league.teams.length < 2}
                                    className={`px-3 py-1.5 text-xs rounded-lg border transition-colors ${
                                        league.scheduleGenerated
                                            ? 'bg-gray-800/50 text-gray-500 border-gray-800 cursor-not-allowed'
                                            : 'bg-blue-900/30 text-blue-400 hover:bg-blue-900/60 border-blue-800'
                                    }`}
                                    title={
                                        league.scheduleGenerated
                                            ? 'Schedule already generated'
                                            : league.teams.length < 2
                                            ? 'Need at least 2 teams'
                                            : 'Generate the 38-week schedule'
                                    }
                                >
                                    {league.scheduleGenerated
                                        ? 'Schedule Generated'
                                        : 'Generate Schedule'}
                                </button>
                                <button
                                    onClick={() => setAddingMemberTo(league)}
                                    className="px-3 py-1.5 text-xs rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700 transition-colors"
                                >
                                    + Add Member
                                </button>
                                <button
                                    onClick={() => {
                                        setEditingLeague(league)
                                    }}
                                    className="px-3 py=1.5 text-xs rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700 transition-colors"
                                >
                                    Edit
                                </button>
                                {isSiteAdmin && (
                                    <button
                                        onClick={() => handleDeleteLeague(league)}
                                        className="px-3 py-1.5 text-xs rounded-lg bg-red-900/30 text-red-400 hover:bg-red-900/60 border border-red-800 transition-colors"
                                    >
                                        Delete
                                    </button>
                                )}
                            </div>
                        </div>

                        {syncDatesResult && ( 
                            <p className="text-xs text-gray-400 mt-2">{syncDatesResult}</p>
                        )}

                        {/* Members Table */}
                        <div className="grid grid-cols-12 gap-4 px-4 py-2 bg-gray-800/50 text-xs font-medium text-gray-400 uppercase tracking-wide">
                            <div className="col-span-3">Username</div>
                            <div className="col-span-4">Email</div>
                            <div className="col-span-2">Role</div>
                            <div className="col-span-3 text-right">Actions</div>
                        </div>

                        {league.members.map(member => (
                            <div
                                key={member.id}
                                className="grid grid-cols-12 gap-4 px-4 py-3 border-t border-gray-800 items-center hover:bg-gray-800/30 transition-colors"
                            >
                                <div className="col-span-3">
                                    <p className="text-sm font-medium text-white">{member.user.username}</p>
                                    {member.user.id === currentUserId && (
                                        <span className="text-xs text-green-500">You</span>
                                    )}
                                </div>
                                <div className="col-span-4">
                                    <p className="text-sm text-gray-400 truncate">{member.user.email}</p>
                                </div>
                                <div className="col-span-2">
                                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                        member.isAdmin
                                            ? 'bg-green-900 text-green-400'
                                            : 'bg-gray-800 text-gray-400'
                                    }`}>
                                        {member.isAdmin ? 'Admin' : 'Member'}
                                    </span>
                                </div>
                                <div className="col-span-3 flex justify-end gap-2">
                                    {member.user.id !== currentUserId && (
                                        <>
                                            <button
                                                onClick={() => handleToggleAdmin(member)}
                                                className="text-xs px-3 py-1.5 rounded-lg br-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700 transition-colors"
                                            >
                                                {member.isAdmin ? 'Remove admin' : 'Make admin' }
                                            </button>
                                            <button
                                                onClick={() => handleRemoveMember(league, member)}
                                                className="text-xs px-3 py-1.5 rounded-lg bg-red-900/30 text-red-400 hover:bg-red-900/60 border border-red-800 transition-colors"
                                            >
                                                Remove
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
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