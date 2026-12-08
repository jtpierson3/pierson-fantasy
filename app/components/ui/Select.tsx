'use client'

import type { SelectHTMLAttributes } from 'react'
import { classNames } from '@/lib/classNames'
import { useFieldControlProps } from './Field'
import styles from './Field.module.css'

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
    invalid?: boolean
}

export function Select({ invalid, className, ...props }: SelectProps) {
    const fieldProps = useFieldControlProps(invalid)
    return <select className={classNames(styles.control, className)} {...props} {...fieldProps} />
}
