import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { classNames } from '@/lib/classNames'
import styles from './Card.module.css'

const cardVariants = cva(styles.card, {
    variants: {
        padding: {
            none: 'p-0',
            md: 'p-4',
            lg: 'p-6',
        },
    },
    defaultVariants: {
        padding: 'md',
    },
})

type CardProps = HTMLAttributes<HTMLElement> &
    VariantProps<typeof cardVariants> & {
        as?: 'div' | 'section' | 'li'
    }

export function Card({ as: Element = 'div', padding, className, ...props }: CardProps) {
    return <Element className={classNames(cardVariants({ padding }), className)} {...props} />
}
