'use client'

import type { TextareaHTMLAttributes } from 'react'
import { classNames } from '@/lib/classNames'
import { useFieldControlProps } from './Field'
import styles from './Field.module.css'

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
    invalid?: boolean
}

export function TextArea({ invalid, className, ...props }: TextAreaProps) {
    const fieldProps = useFieldControlProps(invalid)
    return <textarea className={classNames(styles.control, className)} {...props} {...fieldProps} />
}
