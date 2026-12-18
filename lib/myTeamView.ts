export function computeAvailableFunds(
    fundsBalance: number,
    pendingBids: { amount: number }[]
): number {
    const lockedFunds = pendingBids.reduce((total, bid) => total + bid.amount, 0)
    return fundsBalance - lockedFunds
}