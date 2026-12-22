import { useDroppable } from '@dnd-kit/core'
import { slotLabel } from '@/app/dashboard/my-team/set-lineup/SetLineup.helpers'
import type { FormationSlot } from '@/lib/formations'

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
                className={`w-14 h-14 rounded-full border-2 border-dashed flex items-center justify-center transition-colors ${
                    isOver
                        ? 'border-pitch-content bg-pitch-content/20'
                        : 'border-pitch-content/40 bg-pitch-content/10'
                }`}
            >
                <div className="flex flex-col items-center gap-0.5">
                    <span className="text-pitch-content/60 text-lg leading-none">+</span>
                    <span className="text-pitch-content/40 text-xs">{label}</span>
                </div>
            </div>
        )
    }

    return (
        <div
            ref={setNodeRef}
            className={`flex items-center gap-3 px-3 py-2 border-b border-line transition-colors ${
                isOver ? 'bg-success' : 'bg-surface'
            }`}
        >
            <div
                className={`w-6 h-6 rounded-full border-2 border-dashed flex items-center justify-center flex-shrink-0 ${
                    isOver ? 'border-accent' : 'border-content-muted/50'
                }`}
            >
                <span className={`text-xs leading-none ${isOver ? 'text-accent' : 'text-content-muted/50'}`}>+</span>
            </div>
            <span className="text-xs text-content-muted/50">{label}</span>
        </div>
    )
}