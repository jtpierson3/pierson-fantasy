export type SidelinedCategoryDisplay = {
    kind: 'injured' | 'suspended'
    label: string
}

export function getSidelinedCategoryDisplay(category: string): SidelinedCategoryDisplay {
    if (category === 'suspended') {
        return { kind: 'suspended', label: 'Suspended' }
    }
    return { kind: 'injured', label: 'Injured' }
}
