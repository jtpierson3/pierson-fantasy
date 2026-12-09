import Image from 'next/image'
import { Badge } from '@/app/components/ui/Badge'
import { Card } from '@/app/components/ui/Card'
import { Expandable } from '@/app/components/ui/Expandable'
import { LocalDate } from '@/app/components/ui/LocalDate'
import styles from './SidelinedView.module.css'

type SidelinedPlayer = {
  id: string
  playerId: number
  playerName: string
  playerImage: string | null
  category: string
  typeName: string
  startDate: string
  endDate: string | null
  gamesMissed: number
}

type MySidelinedPlayer = SidelinedPlayer & { teamName: string | null }

type TeamGroup = {
  team: { id: number; name: string; image_path: string }
  players: SidelinedPlayer[]
}

type Props = {
  mySidelined: MySidelinedPlayer[]
  sidelinedByTeam: TeamGroup[]
}

function CategoryBadge({ category }: { category: string }) {
  const isSuspended = category === 'suspended'
  return (
    <Badge className={isSuspended ? styles.suspended : styles.injured}>
      {isSuspended ? 'Suspended' : 'Injured'}
    </Badge>
  )
}

function DetailRow({ player }: { player: SidelinedPlayer }) {
  return (
    <Card>
      <div className="flex items-center gap-3 mb-2">
        <div className="relative w-9 h-9 rounded-full overflow-hidden flex-shrink-0 bg-surface-sunken">
          {player.playerImage && (
            <Image src={player.playerImage} alt={player.playerName} fill className="object-contain" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-content truncate">{player.playerName}</p>
          <p className="text-xs text-content-muted">{player.typeName}</p>
        </div>
        <CategoryBadge category={player.category} />
      </div>
      <div className="flex items-center justify-between text-xs text-content-muted pl-12">
        <span>Since <LocalDate date={player.startDate} /></span>
        <span>{player.gamesMissed} games missed</span>
        {player.endDate && (
          <span>Until <LocalDate date={player.endDate} /></span>
        )}
      </div>
    </Card>      
  )
}

function TeamAccordionItem({ group }: { group: TeamGroup }) {
  return (
    <Expandable
      header={
        <>
          <div className="relative w-6 h-6 flex-shrink-0">
            <Image src={group.team.image_path} alt={group.team.name} fill className="object-contain" />
          </div>
          <span>{group.team.name}</span>
        </>
      }
      trailing={group.players.length}
    >
      <div className="flex flex-col gap-2">
        {group.players.length === 0 ? (
          <p className="text-xs text-content-muted text-center py-2">No current injuries or suspensions</p>
        ) : (
          group.players.map(p => <DetailRow key={p.id} player={p} />)
        )}
      </div>
    </Expandable>
  )
}

export default function SidelinedView({ mySidelined, sidelinedByTeam }: Props) {
  return (
    <div className="p-6">
      <h1 className="text-xl font-medium text-content mb-6">Sidelined</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My team's sidelined players */}
        <div>
          <h2 className="text-sm font-medium text-content mb-3">Your Roster</h2>
          {mySidelined.length === 0 ? (
            <Card padding="lg" className="text-center">
              <p className="text-sm text-content-muted">None of your players are currently sidelined.</p>
            </Card>
          ) : (
            <div className="flex flex-col gap-2">
              {mySidelined.map(p => <DetailRow key={p.id} player={p} />)}
            </div>
          )}
        </div>

        {/* All teams accordion */}
        <div>
          <h2 className="text-sm font-medium text-content mb-3">League-Wide</h2>
          <div className="flex flex-col gap-2">
            {sidelinedByTeam.map(group => (
              <TeamAccordionItem key={group.team.id} group={group} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
