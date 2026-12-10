export function getStatusBadgeClass(isIR: boolean, eligible: boolean, positionColor: string): string {
    if (isIR) return 'bg-danger-soft text-danger-soft-content border-danger-soft-content/30'
    if (!eligible) return 'bg-warning text-warning-content border-warning-content/30'
    return positionColor
}
