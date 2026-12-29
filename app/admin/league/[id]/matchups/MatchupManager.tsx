'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import styles from '@/app/admin/league/[id]/matchups/Matchups.module.css'
import MatchupCard from '@/app/admin/league/[id]/matchups/matchup-card/MatchupCard'
import {
  applyScoreEdit,
  type ScoreDraft,
} from '@/app/admin/league/[id]/matchups/matchup-card/MatchupCard.helpers'
import type { LeagueWithSchedule, Matchup } from '@/app/admin/league/[id]/matchups/matchupTypes'
import ConfirmDialog from '@/app/components/ConfirmDialog'
import { Badge } from '@/app/components/ui/Badge'
import { Button } from '@/app/components/ui/Button'
import { Notice } from '@/app/components/ui/Notice'
import { Tab, TabList, TabPanel, Tabs } from '@/app/components/ui/Tabs'
import { useConfirmAction } from '@/app/hooks/useConfirmAction'
import { classNames } from '@/lib/classNames'
import { postJson } from '@/lib/clientApi'
import { getGameweekStatus } from '@/app/admin/league/[id]/matchups/MatchupManager.helpers'

type FinalizeResponse = {
  finalizedGameweek: number
  newCurrentGameweek: number | null
}

type Props = {
  league: LeagueWithSchedule
  isSiteAdmin: boolean
}

export default function MatchupManager({ league, isSiteAdmin }: Props) {
  const router = useRouter()
  const [selectedWeek, setSelectedWeek] = useState<number>(
    league.gameweeks.find(gameweek => gameweek.isCurrent)?.gameweekNumber ?? 1
  )
  const [drafts, setDrafts] = useState<Record<string, ScoreDraft>>({})
  const [savingId, setSavingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [finalizeNotice, setFinalizeNotice] = useState<string | null>(null)
  const { ask: askConfirm, dialogProps: confirmDialogProps } = useConfirmAction()

  const selectedGameweek = league.gameweeks.find(gameweek => gameweek.gameweekNumber === selectedWeek)
  const status = selectedGameweek && getGameweekStatus(selectedGameweek)

  function handleFinalizeWeek(gameweek: LeagueWithSchedule['gameweeks'][number]) {
    setFinalizeNotice(null)
    askConfirm({
      title: 'Finalize week',
      message: `Finalize Gameweek ${gameweek.gameweekNumber}? This will update the standings and cannot be undone from here.`,
      confirmLabel: 'Finalize week',
      action: async () => {
        const result = await postJson<FinalizeResponse>('/api/admin/league/matchups/finalize-week', {
          gameweekId: gameweek.id,
        })
        if (result.ok) {
          const { finalizedGameweek, newCurrentGameweek } = result.data
          const next = newCurrentGameweek ? ` Gameweek ${newCurrentGameweek} is not current.` : ''
          setFinalizeNotice(`Gameweek ${finalizedGameweek} finalized.${next}`)
        }
        return result
      },
    })
  }

  function handleScoreChange(matchup: Matchup, field: keyof ScoreDraft, value: string) {
      setDrafts(previous => ({
        ...previous,
        [matchup.id]: applyScoreEdit(previous[matchup.id], matchup, field, value),
      }))
  }

  async function updateMatchup(matchupId: string, url: string, body: object) {
    setSavingId(matchupId)
    setError(null)
    const result = await postJson(url, body)
    setSavingId(null)

    if (!result.ok) {
      setError(result.error)
      return
    }
    router.refresh()
  }

  function handleSaveScore(matchupId: string) {
    const draft = drafts[matchupId]
    if (!draft) return
    updateMatchup(matchupId, '/api/admin/league/matchups/update-score', {
      matchupId,
      homePoints: parseFloat(draft.home),
      awayPoints: parseFloat(draft.away),
    })
  }

  function handleToggleComplete(matchup: Matchup) {
    updateMatchup(matchup.id, '/api/admin/league/matchups/toggle-complete', {
      matchupId: matchup.id,
      isComplete: !matchup.isComplete,
    })
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <div className="inline-row muted-text-mb-1">
          <Link href="/admin/league" className="transition-colors hover:text-content">
              League Settings
          </Link>
          <span>/</span>
          <span className="text-content">Matchups</span>
        </div>
        <h1 className="text-xl font-medium text-content">{league.name} — Matchups</h1>
      </div>

      {error && <Notice tone="danger" role="alert" className="mb-4">{error}</Notice>}

      <Tabs value={String(selectedWeek)} onValueChange={value => setSelectedWeek(Number(value))}>
        <TabList className={styles.weeks} aria-label="Gameweek">
          {league.gameweeks.map(gameweek => (
            <Tab
              key={gameweek.id}
              value={String(gameweek.gameweekNumber)}
              className={classNames(styles.week, gameweek.isComplete && styles.finalizedWeek)}
            >
              GW{gameweek.gameweekNumber}
            </Tab>
          ))}
        </TabList>

        {selectedGameweek && (
          <TabPanel value={String(selectedWeek)} className="stacked-list">
            <div className="split-row">
              <h2 className="item-title">Gameweek {selectedGameweek.gameweekNumber}</h2>
              <div className="inline-row">
                {status && <Badge variant={status.variant}>{status.label}</Badge>}
                {isSiteAdmin && (
                  <Button
                    size="sm"
                    onClick={() => handleFinalizeWeek(selectedGameweek)}
                    disabled={selectedGameweek.isComplete}
                  >
                    {selectedGameweek.isComplete ? 'Finalized' : 'Finalize Week'}
                  </Button>
                )}
              </div>
            </div>

            {finalizeNotice && <Notice tone="info" role="status">{finalizeNotice}</Notice>}

            {selectedGameweek.matchups.length === 0 && (
              <p className="muted-text">No matchups this week.</p>
            )}

            {selectedGameweek.matchups.map(matchup => (
              <MatchupCard
                key={matchup.id}
                matchup={matchup}
                draft={drafts[matchup.id]}
                saving={savingId === matchup.id}
                onScoreChange={(field, value) => handleScoreChange(matchup, field, value)}
                onToggleComplete={() => handleToggleComplete(matchup)}
                onSave={() => handleSaveScore(matchup.id)}
                canScore={isSiteAdmin}
              />
            ))}
          </TabPanel>
        )}
      </Tabs>

      <ConfirmDialog {...confirmDialogProps} />
    </div>
  )
}