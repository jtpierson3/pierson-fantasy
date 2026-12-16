'use client'

import {
    useEffect,
    useId,
    useRef,
    useState,
    type FocusEvent,
    type PointerEvent,
    type ReactNode,
} from 'react'
import { classNames } from '@/lib/classNames'
import styles from './DropdownMenu.module.css'

export const CLOSE_DELAY_MILLISECONDS = 150

type DropdownMenuProps = {
    label: ReactNode
    isActive?: boolean
    className?: string
    children: ReactNode
}

export function DropdownMenu({ label, isActive = false, className, children }: DropdownMenuProps) {
    const [isOpen, setIsOpen] = useState(false)
    const rootRef = useRef<HTMLDivElement>(null)
    const headingRef = useRef<HTMLButtonElement>(null)
    const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const isMouseOverRef = useRef(false)
    const isFocusOpenSuppressedRef = useRef(false)
    const panelId = useId()

    function cancelScheduledClose() {
        if (closeTimerRef.current !== null) {
            clearTimeout(closeTimerRef.current)
            closeTimerRef.current = null
        }
    }

    useEffect(() => {
        if (!isOpen) return

        function closeOnOutsidePress(event: globalThis.PointerEvent) {
            if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
        }

        function closeOnEscape(event: KeyboardEvent) {
            if (event.key !== 'Escape') return
            setIsOpen(false)

            if (rootRef.current?.contains(document.activeElement)) {
                isFocusOpenSuppressedRef.current = true
                headingRef.current?.focus()
                isFocusOpenSuppressedRef.current = false
            }
        }

        document.addEventListener('pointerdown', closeOnOutsidePress)
        document.addEventListener('keydown', closeOnEscape)
        return () => {
            document.removeEventListener('pointerdown', closeOnOutsidePress)
            document.removeEventListener('keydown', closeOnEscape)
        }
    }, [isOpen])

    useEffect(() => cancelScheduledClose, [])

    function handlePointerEnter(event: PointerEvent) {
        if (event.pointerType !== 'mouse') return
        isMouseOverRef.current = true
        cancelScheduledClose()
        setIsOpen(true)
    }

    function handlePointerLeave(event: PointerEvent) {
        if (event.pointerType !== 'mouse') return
        isMouseOverRef.current = false
        cancelScheduledClose()
        closeTimerRef.current = setTimeout(() => setIsOpen(false), CLOSE_DELAY_MILLISECONDS)
    }

    // A mouse press focuses the heading before the click arrives. That focus must not count as
    // "keyboard focus opens the menu", or a click could never close it.
    function handleHeadingPointerDown() {
        isFocusOpenSuppressedRef.current = true
    }

    function handleHeadingFocus() {
        if (isFocusOpenSuppressedRef.current) return
        setIsOpen(true)
    }

    function handleHeadingClick() {
        isFocusOpenSuppressedRef.current = false
        // Hovering already opened it, so a click means "keep it open". With no hover toggle.
        if (isMouseOverRef.current) setIsOpen(true)
        else setIsOpen(previous => !previous)
    }

    function handleBlur(event: FocusEvent) {
        const focusMovedInsideMenu = rootRef.current?.contains(event.relatedTarget as Node | null)
        if (focusMovedInsideMenu || isMouseOverRef.current) return
        setIsOpen(false)
    }

    function handleKeyDown(event: KeyboardEvent) {
        if (event.key !== 'Escape' || !isOpen) return
        cancelScheduledClose()
        setIsOpen(false)
        // Moving focus back would fire handleHeadingFocus and reopen the menu, so supress it
        isFocusOpenSuppressedRef.current = true
        headingRef.current?.focus()
        isFocusOpenSuppressedRef.current = false
    }

    return (
        <div
            ref={rootRef}
            className={classNames(styles.root, className)}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            onBlur={handleBlur}
        >
            <button
                ref={headingRef}
                type="button"
                aria-expanded={isOpen}
                aria-controls={isOpen ? panelId: undefined}
                data-active={isActive}
                className={styles.heading}
                onPointerDown={handleHeadingPointerDown}
                onFocus={handleHeadingFocus}
                onClick={handleHeadingClick}
            >
                {label}
                <span aria-hidden="true" className={styles.chevron}>▾</span>
            </button>
            {isOpen && (
                <div id={panelId} className={styles.panel} onClick={() => setIsOpen(false)}>
                    {children}
                </div>
            )}
        </div>
    )
}
