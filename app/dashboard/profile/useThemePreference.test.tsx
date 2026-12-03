import { act, renderHook } from '@testing-library/react'
import { vi } from 'vitest'
import { useThemePreference } from './useThemePreference'

const fetchMock = vi.fn()

beforeEach(() => {
    fetchMock.mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
    vi.unstubAllGlobals()
    fetchMock.mockReset()
    document.documentElement.removeAttribute('data-theme')
})

describe('useThemePreference', () => {
    it('starts with the saved theme and does not call the server', () => {
        const { result } = renderHook(() => useThemePreference('dark'))

        expect(result.current.theme).toBe('dark')
        expect(fetchMock).not.toHaveBeenCalled()
    })

    it('applies the new theme to the page before the save finishes', () => {
        fetchMock.mockReturnValue(new Promise(() => {}))
        const { result } = renderHook(() => useThemePreference('system'))

        act(() => {
            void result.current.selectTheme('dark')
        })

        expect(result.current.theme).toBe('dark')
        expect(document.documentElement.dataset.theme).toBe('dark')
    })

    it('saves the choice with a PATCH request', async () => {
        const { result } = renderHook(() => useThemePreference('system'))

        await act(async () => {
            await result.current.selectTheme('light')
        })

        expect(fetchMock).toHaveBeenCalledWith('/api/user/theme', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ theme: 'light' }),
        })
    })

    it('removes the data-theme attribute when system is chosen', async () => {
        document.documentElement.dataset.theme = 'dark'
        const { result } = renderHook(() => useThemePreference('dark'))

        await act(async () => {
            await result.current.selectTheme('system')
        })

        expect(document.documentElement).not.toHaveAttribute('data-theme')
    })

    it('reverts and reports an error when the server rejects the save', async () => {
        fetchMock.mockResolvedValue({ ok: false })
        const { result } = renderHook(() => useThemePreference('light'))

        await act(async () => {
            await result.current.selectTheme('dark')
        })

        expect(result.current.theme).toBe('light')
        expect(result.current.errorMessage).not.toBeNull()
    })

    it('reverts and reports an error when the network fails', async () => {
        fetchMock.mockRejectedValue(new Error('offline'))
        const { result } = renderHook(() => useThemePreference('light'))

        await act(async () => {
            await result.current.selectTheme('dark')
        })

        expect(result.current.theme).toBe('light')
        expect(result.current.errorMessage).not.toBeNull()
    })

    it('does not revert over a newer choice when an older save fails', async () => {
        let failFirstSave!: () => void
        fetchMock.mockReturnValueOnce(
            new Promise((_, reject) => {
                failFirstSave = () => reject(new Error('offline'))
            }),
        )
        fetchMock.mockResolvedValueOnce({ ok: true })
        const { result } = renderHook(() => useThemePreference('system'))

        let firstSave!: Promise<void>
        act(() => {
            firstSave = result.current.selectTheme('dark')
        })
        await act(async () => {
            await result.current.selectTheme('light')
        })
        await act(async () => {
            failFirstSave()
            await firstSave
        })

        expect(result.current.theme).toBe('light')
        expect(document.documentElement.dataset.theme).toBe('light')
    })
})
