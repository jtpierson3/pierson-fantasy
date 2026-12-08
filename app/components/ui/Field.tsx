'use client'

import { createContext, useContext, useId, type ReactNode } from 'react'
import styles from './Field.module.css'

type FieldContextValue = {
    controlId: string
    describedBy: string | undefined
    hasError: boolean
}

const FieldContext = createContext<FieldContextValue | null>(null)

export function useFieldControlProps(invalid = false) {
    const field = useContext(FieldContext)
    if (!field) return invalid ? { 'aria-invalid': true as const } : {}
    return {
        id: field.controlId,
        'aria-describedby': field.describedBy,
        'aria-invalid': invalid || field.hasError ? (true as const) : undefined,
    }
}

type FieldProps = {
    label: string
    hint?: string
    error?: string
    children: ReactNode
}

export function Field({ label, hint, error, children }: FieldProps) {
    const controlId = useId()
    const hintId = `${controlId}-hint`
    const errorId = `${controlId}-error`
    const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined

    return (
        <FieldContext.Provider value={{ controlId, describedBy, hasError: Boolean(error) }}>
            <div className={styles.field}>
                <label htmlFor={controlId} className={styles.label}>{label}</label>
                {hint && <p id={hintId} className={styles.hint}>{hint}</p>}
                {children}
                {error && <p id={errorId} role="alert" className={styles.error}>{error}</p>}
            </div>
        </FieldContext.Provider>
    )
}
