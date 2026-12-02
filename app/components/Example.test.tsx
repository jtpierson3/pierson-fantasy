import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'

function Counter() {
    const [count, setCount] = useState(0)
    return (
        <button onClick={() => setCount(count + 1)}>
            Clicked {count} times
        </button>
    )
}

describe('jsdom test setup', () => {
    it('renders a component', () => {
        render(<Counter />)
        expect(screen.getByRole('button')).toBeInTheDocument()
    })

    it('responds to user clicks', async () => {
        const user = userEvent.setup()
        render(<Counter />)

        await user.click(screen.getByRole('button'))

        expect(screen.getByRole('button')).toHaveTextContent('Clicked 1 times')
    })
})