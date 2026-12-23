import { render, screen } from '@testing-library/react'
import { Avatar } from '@/app/components/ui/Avatar'

const src = 'https://example.com/saka.png'

describe('Avatar', () => {
    it('shos the image with its description', () => {
        render(<Avatar src={src} alt="Bukayo Saka" />)
        expect(screen.getByRole('img', { name: 'Bukayo Saka' }).getAttribute('src')).toContain('saka.png')
    })

    it('shows no image when there is no source', () => {
        render(<Avatar src={null} alt="Bukayo Saka" />)
        expect(screen.queryByRole('img')).not.toBeInTheDocument()
    })

    it('uses the medium size by default', () => {
        const { container } = render(<Avatar src={null} alt="Bukayo Saka" />)
        expect((container.firstChild as HTMLElement).className).toMatch(/medium/)
    })

    it('uses the small size when asked', () => {
        const { container } = render(<Avatar src={null} alt="Bukayo Saka" size="small" />)
        expect((container.firstChild as HTMLElement).className).toMatch(/small/)
    })
})
