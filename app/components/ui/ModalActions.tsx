import { Button } from './Button'

type ModalActionsProps = {
    onCancel: () => void
    onConfirm: () => void
    confirmLabel: string
    busy?: boolean
    busyLabel?: string
    confirmDisabled?: boolean
    confirmVariant?: 'primary' | 'danger'
}

export function ModalActions({
    onCancel,
    onConfirm,
    confirmLabel,
    busy = false,
    busyLabel = 'Working...',
    confirmDisabled = false,
    confirmVariant = 'primary',
}: ModalActionsProps) {
    return(
        <>
            <Button variant="secondary" className="text-sm" onClick={onCancel} disabled={busy}>
                Cancel
            </Button>
            <Button 
                variant={confirmVariant}
                className="text-sm"
                onClick={onConfirm}
                disabled={busy || confirmDisabled}
            >
                {busy ? busyLabel: confirmLabel}
            </Button>
        </>
    )
}
