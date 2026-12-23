'use client'

import { useState, useCallback, useEffect } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
    FORMATIONS,
    type Formation,
    getFormationSlots,
} from '@/lib/formations'
import { FantasyTeamWithPlayers, PlayerWithDetails, TargetGameweek } from '@/app/dashboard/my-team/types'
import { Button } from '@/app/components/ui/Button'
import { Notice } from '@/app/components/ui/Notice'
import PlayerCard from '@/app/components/player-card/PlayerCard'
import { useAction } from '@/app/hooks/useAction'
import { postJson } from '@/lib/clientApi'
import { MAX_SUBS, MAX_RESERVES, MAX_IR } from '@/lib/leagueRules'
import { applyLineupDrop } from '@/lib/lineupMoves'
import { nextOpenOrder, normalizeSlotOrder } from '@/lib/slotOrder'
import type { SidelinedLookup } from '@/lib/myTeamView'
import { formatCountdown, isEligible } from '@/app/dashboard/my-team/set-lineup/SetLineup.helpers'
import LineupNotes from '@/app/dashboard/my-team/set-lineup/lineup-notes/LineupNotes'
import LineupSlotList from '@/app/dashboard/my-team/set-lineup/lineup-slot-list/LineupSlotList'
import LineupPlayerPanel from '@/app/dashboard/my-team/set-lineup/lineup-player-panel/LineupPlayerPanel'
import LineupPitch from '@/app/dashboard/my-team/set-lineup/lineup-pitch/LineupPitch'
import myTeamStyles from '@/app/dashboard/my-team/MyTeam.module.css'
import styles from '@/app/dashboard/my-team/set-lineup/SetLineup.module.css'

type Props = {
  team: FantasyTeamWithPlayers
  onUpdate: (team: FantasyTeamWithPlayers) => void
  targetGameweek: TargetGameweek
  targetGameweekLockTime: string | null
  sidelinedByPlayerId: SidelinedLookup
}

type SelectedPlayer = {
    fp: PlayerWithDetails
} | null

export default function SetLineupContainer({ team, onUpdate, targetGameweek, targetGameweekLockTime, sidelinedByPlayerId }: Props) {
  const [formation, setFormation] = useState<Formation>(team.formation as Formation)
  const [players, setPlayers] = useState(() =>
    normalizeSlotOrder(team.players, getFormationSlots(team.formation as Formation).length)
  )
  const [activeId, setActiveId] = useState<string | null>(null)
  const saveAction = useAction()
  const runSave = saveAction.run

  const [selectedPlayer, setSelectedPlayer] = useState<SelectedPlayer>(null)

  const dropAction = useAction()
  const runDrop = dropAction.run

  const [now, setNow] = useState(() => new Date())

  // Build slot maps
  const starters = players.filter(p => p.rosterSlot === 'STARTER')
  const subs = players
    .filter(p => p.rosterSlot === 'SUB')
    .sort((a, b) => a.slotOrder - b.slotOrder)
  const reserves = players
    .filter(p => p.rosterSlot === 'RESERVE')
    .sort((a, b) => a.slotOrder - b.slotOrder)
  const ir = players.filter(p => p.rosterSlot === 'IR')

  const activePlayer = activeId ? players.find(p => p.id === activeId) : null

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string)
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveId(null)
    if (!over) return

    setPlayers(previous => applyLineupDrop({
      players: previous,
      activePlayerId: active.id as string,
      overId: over.id as string,
      formation,
      isSidelined: playerId => !!sidelinedByPlayerId[playerId],
    }))
  }

  const lockDate = targetGameweekLockTime ? new Date(targetGameweekLockTime) : null
  const isLocked = lockDate ? now >= lockDate: false

  const sensors = useSensors(useSensor(PointerSensor, { 
    activationConstraint: { distance: 8 } 
  }))

  function handlePlayerClick(fp: PlayerWithDetails, e: React.MouseEvent) {
    if (isLocked) return
    e.stopPropagation()
    setSelectedPlayer({ fp })
  }

  function movePlayers(
    playerId: string, 
    targetSlot: string, 
    replaceId?: string,
    slotIndex?: number
) {
    setPlayers(prev => {
        const updated = [...prev]
        const idx = updated.findIndex(p => p.id === playerId)
        if (idx === -1) return prev

        //If replacing, move the replaced player to the moving player's old slot
        if (replaceId) {
            const replaceIdx = updated.findIndex(p => p.id === replaceId)
            if (replaceIdx !== -1) {
                // Incoming player takes the replaced player's exact slot
                const activeSlot = updated[idx].rosterSlot
                const activeOrder = updated[idx].slotOrder
                const replacedSlot = updated[replaceIdx].rosterSlot
                const replacedOrder = updated[replaceIdx].slotOrder

                //Replaced Player takes the incoming player's old slot
                updated[replaceIdx] = {
                    ...updated[replaceIdx], 
                    rosterSlot: replacedSlot,
                    slotOrder: replacedOrder
                }

                updated[idx] = {
                    ...updated[idx],
                    rosterSlot: activeSlot,
                    slotOrder: activeOrder
                }

                return updated
            }
        }

        // Calculate slotOrder for the target slot
        let newSlotOrder = 0
        if (targetSlot === 'STARTER') {
            newSlotOrder = slotIndex ?? 0
        } else if (targetSlot === 'SUB') {
            const currentSubs = updated.filter(p => p.rosterSlot === 'SUB' && p.id !== playerId)
            newSlotOrder = nextOpenOrder(currentSubs.map(p => p.slotOrder), MAX_SUBS)
        } else if (targetSlot === 'RESERVE') {
            const currentReserves = updated.filter(p => p.rosterSlot === 'RESERVE' && p.id !== playerId)
            newSlotOrder = nextOpenOrder(currentReserves.map(p => p.slotOrder), MAX_RESERVES)
        }

        updated[idx] = { 
            ...updated[idx], 
            rosterSlot: targetSlot as PlayerWithDetails['rosterSlot'],
            slotOrder: newSlotOrder
        }
        return updated
    })
  }

  const handleSave = useCallback(async () => {
    if (isLocked || !targetGameweek) return
    await runSave(
      () => postJson('/api/my-team/lineup', {
        fantasyTeamId: team.id,
        gameweekId: targetGameweek.id,
        formation,
        players: players.map(p => ({
          id: p.id,
          playerId: p.playerId,
          rosterSlot: p.rosterSlot,
          slotOrder: p.slotOrder,
        })),
      }),
      { onSuccess: () => onUpdate({ ...team, formation, players }), refresh: false }
    )
  }, [team, formation, players, onUpdate, isLocked, targetGameweek, runSave])

  const handleDrop = useCallback(async () => {
    if (!selectedPlayer) return
    const confirmed = window.confirm(`Drop ${selectedPlayer.fp.player.display_name} from your roster`)
    if (!confirmed) return

    await runDrop(
      () => postJson('/api/fantasy/roster/drop', {
        fantasyTeamId: team.id,
        playerId: selectedPlayer.fp.player.id,
      }),
      {
        // Remove immediately from local state so the UI updates without
        // waiting on a full server round-trip
        onSuccess: () => {
          setPlayers(prev => prev.filter(p => p.id !== selectedPlayer.fp.id))
          setSelectedPlayer(null)
        },
      }
    )
  }, [selectedPlayer, team.id, runDrop])
  
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <DndContext
      sensors={isLocked ? [] : sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className={myTeamStyles.sectionStack}>
        {/* Formation + Save */}
        <div className="split-row">
          <div className="inline-row flex-wrap">
            <p className="muted-text">Formation:</p>
            <div className="flex gap-1 flex-wrap">
              {FORMATIONS.map(f => (
                <Button
                  key={f}
                  size="sm"
                  variant={formation === f ? 'primary' : 'secondary'}
                  aria-pressed={formation === f}
                  onClick={() => setFormation(f)}
                  disabled={isLocked}
                >
                  {f}
                </Button>
              ))}
            </div>
          </div>
          <Button onClick={handleSave} disabled={saveAction.pending}>
            {saveAction.pending ? 'Saving...' : 'Save Lineup'}
          </Button>
          {saveAction.error && <p role="alert" className={styles.errorText}>{saveAction.error}</p>}
        </div>

        {targetGameweek && lockDate && (
          <Notice tone={isLocked ? 'danger' : 'info'} className="flex flex-col gap-1">
            <div className="split-row">
              <p className="font-medium">
                Lineup for Gameweek {targetGameweek.gameweekNumber}
              </p>
              <p className="font-semibold">
                {isLocked ? 'Locked' : `Closes in ${formatCountdown(lockDate, now)}`}
              </p>
            </div>
            {targetGameweek.competition !== 'premier_league' && (
              <p className="text-xs">
                {targetGameweek.competition === 'league_cup' ? 'League Cup' : 'Domestic Cup' } week - your entire roster is eligible, slot assignments do not affect scoring. Please save a lineup anyway if you made waiver changes to ensure all players are in lineup.
              </p>
            )}
          </Notice>
        )}

        {!targetGameweek && (
          <Notice>No upcoming gameweek to set a lineup for.</Notice>
        )}

        {players.some(fp => !isEligible(fp)) && (
          <Notice tone="warning">
            One or more reserved future transfer targets are on your roster.
            They must remain in Reserve and cannot be moved to Starter, Sub, or IR
            until they join a premier league club.
          </Notice>
        )}

        <div className="flex gap-4">
          {/* Pitch */}
          <div className="flex-1">
            <LineupPitch formation={formation} starters={starters}
              sidelinedByPlayerId={sidelinedByPlayerId} onPlayerClick={handlePlayerClick}/>

            <LineupNotes
              teamId={team.id}
              initialNotes={team.lineupNotes ?? ''}
              onSaved={savedNotes => onUpdate({ ...team, lineupNotes: savedNotes })}  
            />
          </div>

          {/* Player Management Panel*/}
          {selectedPlayer && (
            <LineupPlayerPanel
              key={selectedPlayer.fp.id}
              rosterPlayer={selectedPlayer.fp}
              players={players}
              formation={formation}
              isSidelined={!!sidelinedByPlayerId[selectedPlayer.fp.player.id]}
              onMove={movePlayers}
              onClose={() => setSelectedPlayer(null)}
              onDrop={handleDrop}
              dropPending={dropAction.pending}
              dropError={dropAction.error}
            />
          )}
          

          {/* Subs + Reserves + IR */}
          <div className={styles.sideColumn}>
            <LineupSlotList title="Subs" slotPrefix="sub" maxPlayers={MAX_SUBS} players={subs}
              sidelinedByPlayerId={sidelinedByPlayerId} onPlayerClick={handlePlayerClick} />
            <LineupSlotList title="Reserves" slotPrefix="reserve" maxPlayers={MAX_RESERVES} players={reserves}
              sidelinedByPlayerId={sidelinedByPlayerId} onPlayerClick={handlePlayerClick} />
            <LineupSlotList title="IR" slotPrefix="ir" maxPlayers={MAX_IR} players={ir}
              sidelinedByPlayerId={sidelinedByPlayerId} onPlayerClick={handlePlayerClick} />
          </div>
        </div>
      </div>

      <DragOverlay>
        {activePlayer && <PlayerCard player={activePlayer.player} />}
      </DragOverlay>

    </DndContext>
  )
}
