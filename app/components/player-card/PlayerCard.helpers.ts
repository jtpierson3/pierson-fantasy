export function getSideBorderClass(isHomeTeam: boolean | undefined): string {
    if (isHomeTeam === true) return 'border-side-home'
    if (isHomeTeam === false) return 'border-side-away'
    return 'border-surface'
}
