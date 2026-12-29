import styles from '@/app/admin/league/LeagueSettings.module.css'
import type { LeagueMember } from '@/app/admin/league/leagueTypes'
import { Badge } from '@/app/components/ui/Badge'
import { Button } from '@/app/components/ui/Button'
import { classNames } from '@/lib/classNames'

type Props = {
    member: LeagueMember
    isCurrentUser: boolean
    isSiteAdmin: boolean
    onToggleAdmin: () => void
    onRemove: () => void
}

export default function MemberRow({ member, isCurrentUser, isSiteAdmin, onToggleAdmin, onRemove }: Props) {
    return (
        <div className={classNames(styles.memberGrid, styles.memberRow)}>
            <div className="col-span-3">
                <p className="item-title">{member.user.username}</p>
                {isCurrentUser && <span className="item-detail">You</span>}
            </div>
            <p className="col-span-4 muted-text truncate">{member.user.email}</p>
            <div className="col-span-2">
                <Badge variant={member.isAdmin ? 'success' : 'neutral'}>
                    {member.isAdmin ? 'Admin' : 'Member'}
                </Badge>
            </div>
            <div className="col-span-3 flex justify-end gap-2">
                {!isCurrentUser && (
                    <>
                        {isSiteAdmin && (
                            <Button variant="secondary" size="sm" onClick={onToggleAdmin}>
                                {member.isAdmin ? 'Remove admin' : 'Make admin'}
                            </Button>
                        )}
                        <Button variant="danger" size="sm" onClick={onRemove}>
                            Remove
                        </Button>
                    </>
                )}
            </div>
        </div>
    )
}
