import { describe, it, expect} from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import LoginPage from './LoginPage'

function renderWithRouter(ui) {
  return render(<BrowserRouter>{ui}</BrowserRouter>)
}

describe('LoginPage', () => {
  it('zobrazí formulár na prihlásenie', () => {
    renderWithRouter(<LoginPage />)

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/heslo/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /prihlásiť/i })).toBeInTheDocument()
  })

  it('zobrazí chybu, ak sa odošle prázdny formulár (ak to máš implementované)', async () => {
    renderWithRouter(<LoginPage />)

    const button = screen.getByRole('button', { name: /prihlásiť/i })
    fireEvent.click(button)

    // ak máš nejaké chybové hlášky, uprav podľa reálneho textu
    // expect(await screen.findByText(/email a heslo sú povinné/i)).toBeInTheDocument()
  })
})
