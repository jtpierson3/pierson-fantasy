import { render } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { LocalDate } from './LocalDate'

const isoDate = '2026-12-09T23:30:00.000Z'

describe('LocalDate', () => {
    it('renders a time element carrying the machine-readable date', () => {
        const { container } = render(<LocalDate date={isoDate} />)
        expect(container.querySelector('time')).toHaveAttribute('dateTime', isoDate)
    })

    it("shows the date in the viewer's own locale in the browser", () => {
        const { container } = render(<LocalDate date={isoDate} />)
        expect(container.querySelector('time')).toHaveTextContent(
            new Date(isoDate).toLocaleDateString()
        )
    })

    it('renders a fixed UTC date on the server, whatever the server locale', () => {
        const html = renderToString(<LocalDate date={isoDate} />)
        expect(html).toContain('12/9/2026')
    })

    it('passes className and extra props to the time element', () => {
        const { container } =render(
            <LocalDate date={isoDate} className="custom" title="Start date" />
        )
        const time = container.querySelector('time')
        expect(time).toHaveClass('custom')
        expect(time).toHaveAttribute('title', 'Start date')
    })
})
