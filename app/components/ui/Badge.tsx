import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { classNames } from '@/lib/classNames'
import styles from './Badge.module.css'

const badgeVariants = cva(styles.badge, {
    variants: {
        variant: {
            neutral: 'bg-surface-sunken text-content-muted',
            accent: 'bg-accent text-accent-content',
            danger: 'bg-danger text-danger-content',
            success: 'bg-success text-success-content',
            info: 'bg-info text-info-content',
            'danger-soft': 'bg-danger-soft text-danger-soft-content',
        },
    },
    defaultVariants: {
        variant: 'neutral',
    },
})

type BadgeProps = HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>

export function Badge({ variant, className, ...props }: BadgeProps) {
    return <span className={classNames(badgeVariants({ variant }), className)} {...props} />
}
