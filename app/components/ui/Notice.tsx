import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { classNames } from '@/lib/classNames'
import styles from '@/app/components/ui/Notice.module.css'

const noticeVariants = cva(styles.notice, {
    variants: {
        tone: {
            neutral: 'bg-surface-sunken text-content-muted border-line',
            info: 'bg-info text-info-content border-info-content/30',
            warning: 'bg-warning text-warning-content border-warning-content/30',
            danger: 'bg-danger-soft text-danger-soft-content border-danger-soft-content/30',
        },
    },
    defaultVariants: {
        tone: 'neutral',
    },
})

type NoticeProps = HTMLAttributes<HTMLDivElement> & VariantProps<typeof noticeVariants>

export function Notice({ tone, className, ...props }: NoticeProps) {
    return <div className={classNames(noticeVariants({ tone }), className)} {...props} />
}
