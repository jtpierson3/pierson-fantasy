import { moveEntry, toDraftOrder } from '@/app/admin/league/draft-order-modal/DraftOrderModal.helpers'

function team(id: string, draftPosition: number | null) {
    return { id, name: `Team ${id}`, draftPosition, user: { username: `user-${id}` } }
}

describe('toDraftOrder', () => {
    it('lists teams by their saved draft position', () => {
        const order = toDraftOrder([team('c', 3), team('a', 1), team('b', 2)])

        expect(order.map(entry => entry.id)).toEqual(['a', 'b', 'c'])
    })

    it('puts teams without a saved position last, keeping their order', () => {
        const order = toDraftOrder([team('new', null), team('b', 2), team('newer', null), team('a', 1)])

        expect(order.map(entry => entry.id)).toEqual(['a', 'b', 'new', 'newer'])
    })
})

describe('moveEntry', () => {
    const order = toDraftOrder([team('a', 1), team('b', 2)])

    it('swaps an entry with its neighbor', () => {
        expect(moveEntry(order, 1, -1)).toEqual([order[1], order[0]])
    })

    it('leaves the order alone at either end', () => {
        expect(moveEntry(order, 0, -1)).toEqual(order)
        expect(moveEntry(order, 1, 1)).toEqual(order)
    })
})
