import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import DashboardPage from './DashboardPage';

function renderWithRouter(ui) {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
}

describe('DashboardPage', () => {
  beforeEach(() => {
    // token, aby stránka nerobila redirect na login
    localStorage.setItem('token', 'test-token');

    // mock fetch – vrátime 1 income a 1 expense
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        {
          id: 1,
          amount: 100,
          type: 'INCOME',
          date: new Date().toISOString(),
          note: 'salary',
          category: { id: 1, name: 'Salary', type: 'INCOME' },
        },
        {
          id: 2,
          amount: 50,
          type: 'EXPENSE',
          date: new Date().toISOString(),
          note: 'food',
          category: { id: 2, name: 'Food', type: 'EXPENSE' },
        },
      ],
    });
  });

  afterEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
  });

  it('zobrazí správny zostatok (income - expense)', async () => {
    renderWithRouter(<DashboardPage />);

    await waitFor(() => {
      // Celkové príjmy = 100.00 €
      const incomeLabel = screen.getByText('Celkové príjmy');
      const incomeCard = incomeLabel.parentElement; // toto je ten veľký card div
      expect(
        within(incomeCard).getByText((text) => text.includes('100.00'))
      ).toBeInTheDocument();

      // Celkové výdavky = 50.00 €
      const expenseLabel = screen.getByText('Celkové výdavky');
      const expenseCard = expenseLabel.parentElement;
      expect(
        within(expenseCard).getByText((text) => text.includes('50.00'))
      ).toBeInTheDocument();

      // Zostatok = 50.00 €
      const balanceLabel = screen.getByText('Zostatok');
      const balanceCard = balanceLabel.parentElement;
      expect(
        within(balanceCard).getByText((text) => text.includes('50.00'))
      ).toBeInTheDocument();
    });
  });
});
