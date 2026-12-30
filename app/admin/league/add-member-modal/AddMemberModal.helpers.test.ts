import { getAddableUsers } from '@/app/admin/league/add-member-modal/AddMemberModal.helpers'

describe('getAddableUsers', () => {
    it('leaves out users who are already members', () => {
        const users = [{ id: 'a' }, { id: 'b' }]
        
        expect(getAddableUsers(users, [{ user: users[0]}])).toEqual([users[1]])
    })
})
