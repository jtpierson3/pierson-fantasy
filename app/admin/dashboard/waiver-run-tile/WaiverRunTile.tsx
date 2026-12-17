import { classNames } from '@/lib/classNames'
import type { WaiverRunStatus } from '@/lib/waiverWindowStatus'
import {
    getWaiverRunTileContent,
    type WaiverRunTileVariant,
} from '@/app/admin/dashboard/waiver-run-tile/WaiverRunTile.helpers'
import styles from './WaiverRunTile.module.css'

const variantClassNames: Record<WaiverRunTileVariant, string> = {
    neutral: styles.neutral,
    danger: styles.danger,
    accent: styles.accent,
}

type Props = {
    status: WaiverRunStatus
}

export default function WaiverRunTile({ status }: Props) {
    const { variant, statusWord, detail } = getWaiverRunTileContent(status)

    return (
        <div className={classNames(styles.tile, variantClassNames[variant])}>
            <p className={styles.label}>Waiver Claims</p>
            <p className={styles.statusWord}>{statusWord}</p>
            <p className={styles.detail}>{detail}</p>
        </div>
    )
}
