import { useDroppable } from '@dnd-kit/core'
import { slotLabel } from '@/app/dashboard/my-team/set-lineup/SetLineup.helpers'
import { classNames } from '@/lib/classNames'
import type { FormationSlot } from '@/lib/formations'
import styles from '@/app/dashboard/my-team/set-lineup/SetLineup.module.css'

type Props = {
    slotId: string
    variant: 'pitch' | 'list'
    slot?: FormationSlot
}

export default function LineupEmptySlot({ slotId, variant, slot }: Props) {
    const { setNodeRef, isOver } = useDroppable({ id: slotId })

    const label = slot
        ? slot.type === 'fixed'
            ? slot.position
            : slot.label
        : slotLabel(slotId)

    if (variant === 'pitch') {
        return (
            <div
                ref={setNodeRef}
                className={classNames(styles.pitchSlot, isOver ? styles.pitchSlotOver : styles.pitchSlotIdle)}
            >
                <div className={styles.pitchSlotContent}>
                    <span className={styles.pitchSlotPlus}>+</span>
                    <span className="text-pitch-content/40 text-xs">{label}</span>
                </div>
            </div>
        )
    }

    return (
        <div
            ref={setNodeRef}
            className={classNames(styles.listSlot, isOver ? 'bg-success' : 'bg-surface')}
        >
            <div
                className={classNames(styles.listSlotIcon, isOver ? 'border-accent' : 'border-content-muted/50')}
            >
                <span className={classNames('text-xs leading-none', isOver ? 'text-accent' : 'text-content-muted/50')}>
                    +
                </span>
            </div>
            <span className="text-xs text-content-muted/50">{label}</span>
        </div>
    )
}