export function getAddableUsers<User extends {id: string}>(
    users: User[],
    members: { user: { id: string } }[]
): User[] {
    return users.filter(user => !members.some(member => member.user.id === user.id))
}
