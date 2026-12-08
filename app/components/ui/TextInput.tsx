'use client'

import type { InputHTMLAttributes } from 'react'
import { classNames } from '@/lib/classNames'
import { useFieldControlProps } from './Field'
import styles from './Field.module.css'

type TextInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
    type?: 'text' | 'number' | 'date' | 'password'
    invalid?: boolean
}

export function TextInput({ type = 'text', invalid, className, ...props }: TextInputProps) {
    const fieldProps = useFieldControlProps(invalid)
    return <input type={type} className={classNames(styles.control, className)} {...props} {...fieldProps} />
}
