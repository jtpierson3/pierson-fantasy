import { getSidelinedCategoryDisplay } from './SidelinedPlayerRow.helpers'

describe('getSidelinedCategoryDisplay', () => {
    it('labels a suspension as Suspended', () => {
        expect(getSidelinedCategoryDisplay('suspended')).toEqual({
            kind: 'suspended',
            label: 'Suspended',
        })
    })

    it('labels an injury as Injured', () => {
        expect(getSidelinedCategoryDisplay('injury')).toEqual({
            kind: 'injured',
            label: 'Injured',
        })
    })

    it('treats any other category as an injury, as the page always has', () => {
        expect(getSidelinedCategoryDisplay('illness')).toEqual({
            kind: 'injured',
            label: 'Injured',
        })
    })
})
