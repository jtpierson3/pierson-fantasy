'use client'

import { useId, useState, type HTMLAttributes, type ReactNode } from 'react'
import { classNames } from '@/lib/classNames'
import styles from './Expandable.module.css'

type ExpandableProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
    header: ReactNode
    trailing?: ReactNode
    defaultOpen?: boolean
    children: ReactNode
}

export function Expandable({
    header,
    trailing,
    defaultOpen = false,
    className,
    children,
    ...props
}: ExpandableProps) {
    const [isOpen, setIsOpen] = useState(defaultOpen)
    const baseId = useId()
    const triggerId = `${baseId}-trigger`
    const panelId = `${baseId}-panel`

    return (
        <div className={classNames(styles.root, className)} {...props}>
            <button
                type="button"
                id={triggerId}
                aria-expanded={isOpen}
                aria-controls={isOpen ? panelId : undefined}
                className={styles.trigger}
                onClick={() => setIsOpen(previous => !previous)}
            >
                <span className={styles.header}>{header}</span>
                <span className={styles.trailing}>
                    {trailing}
                    <span aria-hidden="true" className={styles.chevron}>▾</span>
                </span>
            </button>
            {isOpen && (
                <div
                    role="region"
                    id={panelId}
                    aria-labelledby={triggerId}
                    className={styles.panel}
                >
                    {children}
                </div>
            )}
        </div>
    )
}
