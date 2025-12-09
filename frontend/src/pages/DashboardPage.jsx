import { useEffect, useMemo, useState } from 'react'
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  LineChart,
  Line,
  Cell,
} from 'recharts'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'
const colors = [
  '#e6194b', '#3cb44b', '#ffe119', '#4363d8', '#f58231',
  '#911eb4', '#46f0f0', '#f032e6', '#bcf60c', '#fabebe',
  '#008080', '#e6beff', '#9a6324', '#fffac8', '#800000',
  '#aaffc3', '#808000', '#ffd8b1', '#000075', '#808080'
];



function DashboardPage() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const token = localStorage.getItem('token')

  if (!token) {
    window.location.href = '/login'
  }

  useEffect(() => {
    const loadTransactions = async () => {
      try {
        setLoading(true)
        setError('')

        const res = await fetch(`${API_URL}/api/transactions`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (res.status === 401) {
          localStorage.removeItem('token')
          window.location.href = '/login'
          return
        }

        const data = await res.json()
        setTransactions(data)
      } catch (err) {
        console.error(err)
        setError('Nepodarilo sa načítať transakcie')
      } finally {
        setLoading(false)
      }
    }

    loadTransactions()
  }, [])

  const summary = useMemo(() => {
    let income = 0
    let expense = 0

    for (const tx of transactions) {
      if (tx.type === 'INCOME') income += tx.amount
      if (tx.type === 'EXPENSE') expense += tx.amount
    }

    return {
      income,
      expense,
      balance: income - expense,
    }
  }, [transactions])

  const topExpenseCategories = useMemo(() => {
    const map = new Map()

    for (const tx of transactions) {
      if (tx.type !== 'EXPENSE') continue
      const catName = tx.category?.name || 'Neznáma kategória'
      const prev = map.get(catName) ?? 0
      map.set(catName, prev + tx.amount)
    }

    const arr = Array.from(map.entries()).map(([name, total]) => ({
      name,
      total: Number(total.toFixed(2)),
    }))

    arr.sort((a, b) => b.total - a.total)
    return arr.slice(0, 10)
  }, [transactions])

  const topIncomeCategories = useMemo(() => {
    const map = new Map()

    for (const tx of transactions) {
      if (tx.type !== 'INCOME') continue
      const catName = tx.category?.name || 'Neznáma kategória'
      const prev = map.get(catName) ?? 0
      map.set(catName, prev + tx.amount)
    }

    const arr = Array.from(map.entries()).map(([name, total]) => ({
      name,
      total: Number(total.toFixed(2)),
    }))

    arr.sort((a, b) => b.total - a.total)
    return arr.slice(0, 10)
  }, [transactions])


  const balanceOverTime = useMemo(() => {
    const map = new Map()

    for (const tx of transactions) {
      const d = new Date(tx.date)
      if (Number.isNaN(d.getTime())) continue

      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

      if (!map.has(key)) {
        map.set(key, { income: 0, expense: 0 })
      }

      const entry = map.get(key)
      if (tx.type === 'INCOME') entry.income += tx.amount
      if (tx.type === 'EXPENSE') entry.expense += tx.amount
    }

    const arr = Array.from(map.entries()).map(([month, vals]) => ({
      month,
      income: Number(vals.income.toFixed(2)),
      expense: Number(vals.expense.toFixed(2)),
      balance: Number((vals.income - vals.expense).toFixed(2)),
    }))

    arr.sort((a, b) => (a.month > b.month ? 1 : -1))
    return arr
  }, [transactions])

  const expenseCategoryPercentages = useMemo(() => {
    const map = new Map()
    let totalExpense = 0

    for (const tx of transactions) {
      if (tx.type !== 'EXPENSE') continue

      totalExpense += tx.amount
      const cat = tx.category?.name || 'Neznáma kategória'
      const prev = map.get(cat) ?? 0
      map.set(cat, prev + tx.amount)
    }

    return Array.from(map.entries()).map(([name, value]) => ({
      name,
      total: Number(value.toFixed(2)),
      percentage: totalExpense ? Number(((value / totalExpense) * 100).toFixed(2)) : 0,
    }))
  }, [transactions])

  const incomeCategoryPercentages = useMemo(() => {
    const map = new Map();
    let totalIncome = 0;

    for (const tx of transactions) {
      if (tx.type !== 'INCOME') continue;

      totalIncome += tx.amount;
      const cat = tx.category?.name || 'Neznáma kategória';
      const prev = map.get(cat) ?? 0;
      map.set(cat, prev + tx.amount);
    }

    return Array.from(map.entries()).map(([name, value]) => ({
      name,
      total: Number(value.toFixed(2)),
      percentage: totalIncome ? Number(((value / totalIncome) * 100).toFixed(2)) : 0,
    }));
  }, [transactions]);

  const topTransactionsCombined = useMemo(() => {
    const sorted = [...transactions]
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 10)
      .map(tx => ({
        name: tx.description ? tx.description.slice(0, 20) : 'Bez popisu',
        income: tx.type === 'INCOME' ? tx.amount : 0,
        expense: tx.type === 'EXPENSE' ? tx.amount : 0,
      }));
    return sorted;
  }, [transactions]);


  const savingsRateOverTime = useMemo(() => {
    const map = new Map()

    for (const tx of transactions) {
      const d = new Date(tx.date)
      if (Number.isNaN(d.getTime())) continue

      const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      if (!map.has(month)) map.set(month, { income: 0, expense: 0 })

      const entry = map.get(month)
      if (tx.type === 'INCOME') entry.income += tx.amount
      if (tx.type === 'EXPENSE') entry.expense += tx.amount
    }

    return Array.from(map.entries())
      .map(([month, v]) => ({
        month,
        income: v.income,
        expense: v.expense,
        savingsRate: v.income ? Number((((v.income - v.expense) / v.income) * 100).toFixed(2)) : 0,
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
  }, [transactions])

  return (
    <div>
      <h1>Dashboard</h1>
      <p style={{ marginTop: '0.5rem', maxWidth: '650px' }}>
        Vitajte v aplikácii <strong>Expense Tracker</strong>. Tu nájdete prehľad o
        príjmoch, výdavkoch a ich vývoji.
      </p>

      {error && (
        <div style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '0.5rem' }}>
          {error}
        </div>
      )}

      <section style={{ marginTop: '1.5rem', marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', maxWidth: '700px' }}>
        <div style={{ ...cardStyle, borderTop: '3px solid #16a34a' }}>
          <div style={cardLabelStyle}>Celkové príjmy</div>
          <div style={cardValueStyle}>{summary.income.toFixed(2)} €</div>
        </div>
        <div style={{ ...cardStyle, borderTop: '3px solid #b91c1c' }}>
          <div style={cardLabelStyle}>Celkové výdavky</div>
          <div style={cardValueStyle}>{summary.expense.toFixed(2)} €</div>
        </div>
        <div style={{ ...cardStyle, borderTop: '3px solid #2563eb' }}>
          <div style={cardLabelStyle}>Zostatok</div>
          <div style={cardValueStyle}>{summary.balance.toFixed(2)} €</div>
        </div>
      </section>


      <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', gap: '1.5rem' }}>

        {/* Top 10 výdavkových kategórií */}
        <div style={chartCardStyle}>
          <h2 style={{ marginBottom: '0.75rem' }}>Top 10 výdavkových kategórií</h2>
          {topExpenseCategories.length === 0 ? (
            <p style={{ fontSize: '0.9rem' }}>
              Zatiaľ nemáte žiadne výdavky. Skúste pridať transakciu v sekcii „Transakcie“.
            </p>
          ) : (
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={topExpenseCategories} margin={{ top: 10, right: 20, left: 0, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-30} textAnchor="end" interval={0} height={60} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="total">
                    {topExpenseCategories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Top 10 príjmových kategórií */}
        <div style={chartCardStyle}>
          <h2 style={{ marginBottom: '0.75rem' }}>Top 10 príjmových kategórií</h2>
          {topIncomeCategories.length === 0 ? (
            <p style={{ fontSize: '0.9rem' }}>
              Zatiaľ nemáte žiadne príjmy. Skúste pridať transakciu v sekcii „Transakcie“.
            </p>
          ) : (
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={topIncomeCategories} margin={{ top: 10, right: 20, left: 0, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-30} textAnchor="end" interval={0} height={60} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="total">
                    {topIncomeCategories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Podiel výdavkových kategórií (Pie Chart) */}
        <div style={chartCardStyle}>
          <h2 style={{ marginBottom: '0.75rem' }}>Podiel výdavkov podľa kategórie</h2>
          {expenseCategoryPercentages.length === 0 ? (
            <p style={{ fontSize: '0.9rem' }}>
              Zatiaľ nemáte žiadne výdavky. Po ich pridaní sa zobrazí koláčový graf.
            </p>
          ) : (
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Tooltip />
                  <Pie data={expenseCategoryPercentages} dataKey="total" nameKey="name" outerRadius={100} label={(entry) => `${entry.name} (${entry.percentage}%)`}>
                    {expenseCategoryPercentages.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Podiel príjmových kategórií (Pie Chart) */}
        <div style={chartCardStyle}>
          <h2 style={{ marginBottom: '0.75rem' }}>Podiel príjmov podľa kategórie</h2>
          {incomeCategoryPercentages.length === 0 ? (
            <p style={{ fontSize: '0.9rem' }}>
              Zatiaľ nemáte žiadne príjmy. Po ich pridaní sa zobrazí koláčový graf.
            </p>
          ) : (
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Tooltip />
                  <Pie
                    data={incomeCategoryPercentages}
                    dataKey="total"
                    nameKey="name"
                    outerRadius={100}
                    label={(entry) => `${entry.name} (${entry.percentage}%)`}
                  >
                    {incomeCategoryPercentages.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Top 10 najväčších transakcií */}
        <div style={chartCardStyle}>
          <h2 style={{ marginBottom: '0.75rem' }}>Top 10 najväčších transakcií (výdavky + príjmy)</h2>
          {(topExpenseCategories.length === 0 && topIncomeCategories.length === 0) ? (
            <p style={{ fontSize: '0.9rem' }}>
              Zatiaľ nemáte žiadne transakcie. Po ich pridaní sa zobrazí graf.
            </p>
          ) : (
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <BarChart
                  data={[
                    ...topExpenseCategories.map(e => ({ ...e, name: e.name + " (V)" })),
                    ...topIncomeCategories.map(e => ({ ...e, name: e.name + " (P)" }))
                  ]}
                  margin={{ top: 10, right: 20, left: 0, bottom: 40 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-30} textAnchor="end" interval={0} height={60} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="total">
                    {[
                      ...topExpenseCategories,
                      ...topIncomeCategories
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Zostatok v čase */}
        <div style={chartCardStyle}>
          <h2 style={{ marginBottom: '0.75rem' }}>Zostatok v čase (mesačne)</h2>
          {balanceOverTime.length === 0 ? (
            <p style={{ fontSize: '0.9rem' }}>
              Zatiaľ nemáme dostatok transakcií na zobrazenie grafu. Po pridaní príjmov a výdavkov sa tu zobrazí vývoj zostatku.
            </p>
          ) : (
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <LineChart data={balanceOverTime} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="balance" stroke="#2563eb" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {loading && <p style={{ marginTop: '1rem' }}>Načítavam dáta…</p>}
    </div>
  )
}

const cardStyle = {
  backgroundColor: 'white',
  borderRadius: '0.75rem',
  padding: '1rem 1.2rem',
  boxShadow: '0 5px 15px rgba(0,0,0,0.06)',
}

const cardLabelStyle = {
  fontSize: '0.85rem',
  color: '#6b7280',
  marginBottom: '0.25rem',
}

const cardValueStyle = {
  fontSize: '1.3rem',
  fontWeight: '600',
}

const chartCardStyle = {
  backgroundColor: 'white',
  borderRadius: '0.75rem',
  padding: '1rem 1.25rem',
  boxShadow: '0 5px 15px rgba(0,0,0,0.06)',
}

export default DashboardPage
