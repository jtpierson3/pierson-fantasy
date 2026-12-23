import Image from 'next/image'
import { classNames } from '@/lib/classNames'
import styles from '@/app/components/ui/Avatar.module.css'

type Props = {
    src: string | null
    alt: string
    size?: 'small' | 'medium'
}

export function Avatar({ src, alt, size = 'medium' }: Props) {
    return (
        <div className={classNames(styles.avatar, styles[size])}>
            {src && <Image src={src} alt={alt} fill className="object-contain" />}
        </div>
    )
}