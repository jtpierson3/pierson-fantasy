'use client'

import { Button } from '@/app/components/ui/Button'
import { Modal } from '@/app/components/ui/Modal'

type ConfirmDialogProps = {
    request: { title: string; message: string; confirmLabel?: string } | null
    loading: boolean
    error: string | null
    onConfirm: () => void
    onCancel: () => void
}

export default function ConfirmDialog({ request, loading, error, onConfirm, onCancel }: ConfirmDialogProps) {
    return (
        <Modal
            open={request !== null}
            onClose={onCancel}
            title={request?.title ?? ''}
            dismissable={!loading}
            footer={
                <>
                    <Button variant="secondary" onClick={onCancel} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant="danger" onClick={onConfirm} disabled={loading}>
                        {loading ? 'Working...' : (request?.confirmLabel ?? 'Delete')}
                    </Button>
                </>
            }
        >
            <p className="text-sm text-content-muted">{request?.message}</p>
            {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        </Modal>
    )
}
