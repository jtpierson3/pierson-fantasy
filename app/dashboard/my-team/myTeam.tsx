'use client'

import { useState, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import type { FantasyTeamWithPlayers, TargetGameweek } from './types'
import LatestLineup from './latest-lineup/LatestLineup'
import TeamStats from './team-stats/TeamStats'
import SetLineup from './set-lineup/SetLineup'
import WaiversTab from './waivers/WaiversTab'
import { ClaimStatus, BidStatus } from './waivers/WaiversTab'
import { Tabs, TabList, Tab, TabPanel } from '@/app/components/ui/Tabs'

const TABS = [
    { id: 'lineup', label: 'Latest Lineup'},
    { id: 'performance', label: 'Team Stats' },
    { id: 'set-lineup', label: 'Set Lineup'},
    { id: 'waivers', label: 'Waivers' }
] as const

type TabId = (typeof TABS)[number]['id']

function isTabId(value: string | null): value is TabId {
    return TABS.some(tab => tab.id === value)
}

type Props = {
    fantasyTeam: FantasyTeamWithPlayers
    myClaims: ClaimStatus[]
    myBids: BidStatus[]
    availableFunds: number
    targetGameweek: TargetGameweek
    targetGameweekLockTime: string | null
    sidelinedByPlayerId: Record<number, { category: string; typeName: string; endDate: string | null }>
}

export default function MyTeam({ fantasyTeam, myClaims, myBids, availableFunds, targetGameweek, targetGameweekLockTime, sidelinedByPlayerId }: Props) {
    const router = useRouter()
    const searchParams = useSearchParams()

    const tabParameter = searchParams.get('tab')
    const initialTab: TabId = isTabId(tabParameter) ? tabParameter : 'lineup'
    const [activeTab, setActiveTab] = useState<TabId>(initialTab)
    const [team, setTeam] = useState(fantasyTeam)

    const [isEditingName, setIsEditingName] = useState(false)
    const [nameInput, setNameInput] = useState(team.name)
    const [savingName, setSavingName] = useState(false)
    const [nameError, setNameError] = useState<string | null>(null)

    const handleSaveName = useCallback(async () => {
        if (!nameInput.trim()) {
            setNameError('Team name is required')
            return
        }
        setSavingName(true)
        setNameError(null)
        try {
            const res = await fetch('/api/my-team/rename', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fantasyTeamId: team.id, name: nameInput })
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error ?? 'Failed to rename team')
            setTeam(prev => ({ ...prev, name: nameInput.trim() }))
            setIsEditingName(false)
            router.refresh()
        } catch (err) {
            setNameError(err instanceof Error ? err.message : 'Failed to rename team')
        } finally {
            setSavingName(false)
        }
    }, [nameInput, team.id, router])

    return(
        <div className="p-6">
            {/* Header */}
            <div className="mb-6">
                {isEditingName ? (
                    <div className="flex items-center gap-2">
                        <input 
                            type="text"
                            value={nameInput}
                            onChange={e => setNameInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSaveName()}
                            autoFocus
                            className="text-xl font-medium text-gray-900 border-b-2 border-green-600 focus:outline-none bg-transparent"
                        />
                        <button
                            onClick={handleSaveName}
                            disabled={savingName}
                            className="px-3 py-1 text-xs rounded-lg bg-green-700 text-white hover:bg-green-600 transtition-colors disabled:opacity-50"
                        >
                            {savingName ? 'Saving...' : 'Save'}
                        </button>
                        <button
                            onClick={() => {
                                setIsEditingName(false)
                                setNameInput(team.name)
                                setNameError(null)
                            }}
                            className="px-3 py-1 text-xs rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                ) : (
                    <div className="flex items-center gap-2">
                        <h1 className="text-xl font-medium text-gray-900">{team.name}</h1>
                        <button
                            onClick={() => setIsEditingName(true)}
                            className="text-gray-400 hover:text-gray-600 transition-colors"
                            title="Rename team"
                        >
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M9.5 2.5l2 2L4 12H2v-2L9.5 2.5z" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                        </button>
                    </div>
                )}
                {nameError && (
                    <p className="text-xs text-red-500 mt-1">{nameError}</p>
                )}
                <p className="text-sm text-gray-500 mt-1">{team.fantasyLeague.name}</p>
            </div>

            <Tabs
                value={activeTab}
                onValueChange={value => {
                    if (isTabId(value)) setActiveTab(value)
                }}
            >
                <TabList aria-label="My team views" className="mb-6">
                    {TABS.map(tab => (
                        <Tab key={tab.id} value={tab.id}>{tab.label}</Tab>
                    ))}
                </TabList>

                <TabPanel value="lineup">
                    <LatestLineup team={team} />
                </TabPanel>
                <TabPanel value="performance">
                    <TeamStats team={team} />
                </TabPanel>
                <TabPanel value="set-lineup">
                    <SetLineup
                        team={team}
                        onUpdate={setTeam}
                        targetGameweek={targetGameweek}
                        targetGameweekLockTime={targetGameweekLockTime}
                        sidelinedByPlayerId={sidelinedByPlayerId}
                    />
                </TabPanel>
                <TabPanel value="waivers">
                    <WaiversTab
                        team={team}
                        initialClaims={myClaims}
                        initialBids={myBids}
                        availableFunds={availableFunds}
                    />
                </TabPanel>
            </Tabs>
        </div>
    )
}