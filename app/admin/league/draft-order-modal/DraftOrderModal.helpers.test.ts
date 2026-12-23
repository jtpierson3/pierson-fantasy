import { toDraftOrder } from '@/app/admin/league/draft-order-modal/DraftOrderModal.helpers'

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
