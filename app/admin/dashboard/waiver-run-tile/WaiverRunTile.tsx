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
    onActivate?: () => void
}

export default function WaiverRunTile({ status, onActivate }: Props) {
    const { variant, statusWord, detail } = getWaiverRunTileContent(status)

    const content = (
        <>
            <p className={styles.label}>Waiver Claims</p>
            <p className={styles.statusWord}>{statusWord}</p>
            <p className={styles.detail}>{detail}</p>
        </>
    )

    if (onActivate) {
        return (
            <button
                type="button"
                onClick={onActivate}
                className={classNames(styles.tile, variantClassNames[variant], styles.clickable)}
            >
                {content}
            </button>
        )
    }

    return (<div className={classNames(styles.tile, variantClassNames[variant])}>{content}</div>)
}
