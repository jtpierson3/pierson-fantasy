import Image from 'next/image'
import { Badge } from '@/app/components/ui/Badge'
import { Card } from '@/app/components/ui/Card'
import { LocalDate } from '@/app/components/ui/LocalDate'
import type { SidelinedPlayerView } from '@/lib/sidelinedView'
import { getSidelinedCategoryDisplay } from './SidelinedPlayerRow.helpers'
import styles from './Sidelined.module.css'

export default function SidelinedPlayerRow({ player }: { player: SidelinedPlayerView }) {
    const category = getSidelinedCategoryDisplay(player.category)

    return (
        <Card>
            <div className={styles.rowHeader}>
                <div className={styles.playerImage}>
                    {player.playerImage && (
                        <Image src={player.playerImage} alt={player.playerName} fill className="object-contain" />
                    )}
                </div>
                <div className="flex-1 min-w-0">
                    <p className={styles.playerName}>{player.playerName}</p>
                    <p className="text-xs text-content-muted">{player.typeName}</p>
                </div>
                <Badge className={styles[category.kind]}>{category.label}</Badge>
            </div>
            <div className={styles.rowDetails}>
                <span>Since <LocalDate date={player.startDate} /></span>
                <span>{player.gamesMissed} games missed</span>
                {player.endDate && (
                    <span>Until <LocalDate date={player.endDate} /></span>
                )}
            </div>
        </Card>
    )
}
