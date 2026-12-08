import type { CSSProperties, ElementType, HTMLAttributes } from 'react'
import { classNames } from '@/lib/classNames'
import { getContrastTone } from '@/lib/colors'
import styles from './ColorFill.module.css'

type ColorFillProps = Omit<HTMLAttributes<HTMLElement>, 'color'> & {
    color?: string | null
    tint?: boolean
    as?: ElementType
}

export function ColorFill({ color, tint = false, as: Tag = 'span', className, ...props }: ColorFillProps) {
    const contrastTone = getContrastTone(color)
    const hasValidColor = contrastTone !== null
    const tone = tint ? null : contrastTone
    return (
        <Tag
            className={classNames(styles.fill, tint && styles.tint, className)}
            data-contrast={tone ?? undefined}
            style={hasValidColor ? ({ '--c': color } as CSSProperties) : undefined}
            {...props}
        />
    )
}
