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
    const tone = tint ? null : getContrastTone(color)
    return (
        <Tag
            className={classNames(styles.fill, tint && styles.tint, className)}
            data-contrast={tone ?? undefined}
            style={color ? ({ '--c': color } as CSSProperties) : undefined}
            {...props}
        />
    )
}
