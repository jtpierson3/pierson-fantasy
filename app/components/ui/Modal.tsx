'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'
import { classNames } from '@/lib/classNames'

const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
}

type ModalProps = {
    open: boolean
    onClose: () => void
    title: string
    children: ReactNode
    footer?: ReactNode
    size?: keyof typeof sizeClasses
    dismissable?: boolean
}

export function Modal({
    open,
    onClose,
    title,
    children,
    footer,
    size = 'md',
    dismissable = true,
}: ModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null)
    const titleId = useId()

    useEffect(() => {
        const dialog = dialogRef.current
        if (!dialog) return
        if (open && !dialog.open) dialog.showModal()
        if (!open && dialog.open) dialog.close()
    }, [open])

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            onCancel={event => {
                event.preventDefault()
                if (dismissable) onClose()
            }}
            onClick={event => {
                if (dismissable && event.target === event.currentTarget) onClose()
            }}
            className={classNames(
                'm-auto w-[calc(100%-2rem)] rounded-xl border border-line bg-surface-raised',
                'text-content shadow-xl backdrop:bg-black/60',
                sizeClasses[size],
            )}
        >
            <div className="p-6">
                <h2 id={titleId} className="mb-2 text-base font-medium">
                    {title}
                </h2>
                {children}
                {footer && <div className="mt-6 flex justify-end gap-3">{footer}</div>}
            </div>
        </dialog>
    )
}
