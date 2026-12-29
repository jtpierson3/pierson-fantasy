import { cva, type VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes } from 'react'
import { classNames } from '@/lib/classNames'

export const buttonVariants = cva(
    'inline-flex items-center justify-center rounded-md font-medium transition-colors ' +
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ' +
        'disabled:cursor-not-allowed disabled:opacity-50',
    {
        variants: {
            variant: {
                primary: 'bg-accent text-accent-content hover:bg-accent-hover',
                secondary:
                    'border border-line bg-surface-raised text-content hover:bg-surface-sunken',
                danger: 'bg-danger text-danger-content hover:bg-danger-hover',
                ghost: 'text-content hover:bg-surface-sunken',
            },
            size: {
                sm: 'px-3 py-1 text-sm',
                md: 'px-4 py-2 text-base'
            },
        },
        defaultVariants: {
            variant: 'primary',
            size: 'md',
        },
    },
)

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
    VariantProps<typeof buttonVariants>

export function Button({ variant, size, className, type = 'button', ...props }: ButtonProps) {
    return (
        <button
            type={type}
            className={classNames(buttonVariants({ variant, size }), className)}
            {...props}
        />
    )
}
