import { classNames } from './classNames'

describe('classNames', () => {
    it('joins class names', () => {
        expect(classNames('px-2', 'py-1')).toBe('px-2 py-1')
    })
    
    it('drops falsy values', () => {
        expect(classNames('px-2', false, null, undefined, 'py-1')).toBe('px-2 py-1')
    })

    it('applies classes conditionally with object syntax', () => {
        expect(classNames('px-2', { 'bg-accent': true, 'bg-danger': false })).toBe('px-2 bg-accent')
    })

    it('lets a later Tailwind class override a conflicting earlier one', () => {
        expect(classNames('px-2', 'px-4')).toBe('px-4')
    })

    it('keeps non-conflicting classes when merging', () => {
        expect(classNames('px-2 py-1', 'px-4')).toBe('py-1 px-4')
    })

    it('understands our custom token colors as conflicting', () => {
        expect(classNames('bg-accent', 'bg-danger')).toBe('bg-danger')
    })
})