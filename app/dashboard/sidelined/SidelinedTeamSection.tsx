import Image from 'next/image'
import { Expandable } from '@/app/components/ui/Expandable'
import type { SidelinedTeamGroup } from '@/lib/sidelinedView'
import SidelinedPlayerRow from './SidelinedPlayerRow'
import styles from './Sidelined.module.css'

export default function SidelinedTeamSection({ group }: { group: SidelinedTeamGroup }) {
    return (
        <Expandable
            header={
                <>
                    <div className={styles.teamLogo}>
                        <Image src={group.team.image_path} alt={group.team.name} fill className="object-contain" />
                    </div>
                    <span>{group.team.name}</span>
                </>
            }
            trailing={group.players.length}
        >
            <div className={styles.list}>
                {group.players.length === 0 ? (
                    <p className={styles.emptyMessage}>No current injuries or suspensions</p>
                ) : (
                    group.players.map(player => <SidelinedPlayerRow key={player.id} player={player} />)
                )}
            </div>
        </Expandable>
    )
}
