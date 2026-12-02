import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { ThemePicker } from './ThemePicker'
import styles from './page.module.css'

export default async function ProfilePage() {
    const { userId: clerkId } = await auth()
    if (!clerkId) redirect('/sign-in')

    const user = await prisma.user.findUnique({
        where: { clerkId },
        select: { theme: true },
    })
    if (!user) redirect('/sign-in')

    return (
        <div className={styles.page}>
            <h1 className={styles.title}>Preferences</h1>
            <p className={styles.description}>Choose how Pierson Fantasy looks for you:</p>
            <div className={styles.section}>
                <ThemePicker savedTheme={user.theme} />
            </div>
        </div>
    )
}
