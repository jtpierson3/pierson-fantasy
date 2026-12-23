import ClaimSearch from '@/app/dashboard/my-team/waivers/claim-search/ClaimSearch'
import PendingClaims from '@/app/dashboard/my-team/waivers/pending-claims/PendingClaims'
import TransferBids from '@/app/dashboard/my-team/waivers/transfer-bids/TransferBids'
import type { FantasyTeamWithPlayers } from '@/app/dashboard/my-team/types'
import type { BidStatus, ClaimStatus } from '@/lib/myTeamView'
import styles from '@/app/dashboard/my-team/waivers/Waivers.module.css'

type Props = {
  team: FantasyTeamWithPlayers
  initialClaims: ClaimStatus[]
  initialBids: BidStatus[]
  availableFunds: number
}

export default function WaiversTab({ team, initialClaims, initialBids, availableFunds }: Props) {
  return (
    <div className={styles.tab}>
      <ClaimSearch team={team} />
      {/* The key rebuilds the list, with its saved order, when the claims change */}
      <PendingClaims
        key={initialClaims.map(claim => claim.id).join(',')}
        team={team}
        initialClaims={initialClaims}
        availableFunds={availableFunds}
      />
      <TransferBids team={team} bids={initialBids} availableFunds={availableFunds} />
    </div>
  )
}
