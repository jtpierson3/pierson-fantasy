import { Card } from '@/app/components/ui/Card'
import type { MySidelinedPlayerView, SidelinedTeamGroup } from '@/lib/sidelinedView'
import SidelinedPlayerRow from './SidelinedPlayerRow'
import SidelinedTeamSection from './SidelinedTeamSection'
import styles from './Sidelined.module.css'

type Props = {
    mySidelined: MySidelinedPlayerView[]
    sidelinedByTeam: SidelinedTeamGroup[]
}

export default function SidelinedView({ mySidelined, sidelinedByTeam }: Props) {
    return (
        <div className="p-6">
            <h1 className={styles.pageTitle}>Sidelined</h1>

            <div className={styles.columns}>
                {/* My team's sidelined players */}
                <div>
                    <h2 className={styles.sectionTitle}>Your Roster</h2>
                    {mySidelined.length === 0 ? (
                        <Card padding="lg" className="text-center">
                            <p className="text-sm text-content-muted">None of your players are currently sidelined.</p>
                        </Card>
                    ) : (
                        <div className={styles.list}>
                            {mySidelined.map(player => <SidelinedPlayerRow key={player.id} player={player} />)}
                        </div>
                    )}
                </div>

                {/* All teams */}
                <div>
                    <h2 className={styles.sectionTitle}>League-Wide</h2>
                    <div className={styles.list}>
                        {sidelinedByTeam.map(group => (
                            <SidelinedTeamSection key={group.team.id} group={group} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}