import { useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

function TransactionsPage() {
  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // filter podľa typu (v prípade potreby)
  const [filterType, setFilterType] = useState('ALL')

  // form state
  const [amount, setAmount] = useState('')
  const [type, setType] = useState('EXPENSE') // default výdavok
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [categoryId, setCategoryId] = useState('')
  const [note, setNote] = useState('')

  const token = localStorage.getItem('token')

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }

  // Ak token chýba, je niečo zlé – login by to mal riešiť, ale pre istotu:
  if (!token) {
    // toto je fallback, ProtectedLayout by to mal vyriešiť
    window.location.href = '/login'
  }

  // Načítanie kategórií a transakcií pri načítaní stránky
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        setError('')

        // načítaj kategórie
        const catRes = await fetch(`${API_URL}/api/categories`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (catRes.status === 401) {
          localStorage.removeItem('token')
          window.location.href = '/login'
          return
        }

        const catData = await catRes.json()
        setCategories(catData)

        // predvyber prvú kategóriu, ak nemáme vybranú
        if (catData.length > 0 && !categoryId) {
          setCategoryId(String(catData[0].id))
          setType(catData[0].type || 'EXPENSE')
        }

        // načítaj transakcie
        const txRes = await fetch(`${API_URL}/api/transactions`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (txRes.status === 401) {
          localStorage.removeItem('token')
          window.location.href = '/login'
          return
        }

        const txData = await txRes.json()
        setTransactions(txData)
      } catch (err) {
        console.error(err)
        setError('Nepodarilo sa načítať dáta')
      } finally {
        setLoading(false)
      }
    }

    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // chceme spustiť len raz pri načítaní stránky

  const handleAddTransaction = async (e) => {
    e.preventDefault()
    setError('')

    if (!amount || !date || !categoryId) {
      setError('Vyplňte prosím všetky povinné polia')
      return
    }

    try {
      setLoading(true)

      const res = await fetch(`${API_URL}/api/transactions`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          amount: parseFloat(amount),
          type,
          date,
          categoryId: Number(categoryId),
          note,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => null)
        throw new Error(data?.message || 'Nepodarilo sa vytvoriť transakciu')
      }

      const newTx = await res.json()

      const newTxWithCategoryName = {
        ...newTx,
        category: categories.find((c) => c.id === newTx.categoryId) || null,
      }

      // pridáme novú transakciu na začiatok zoznamu
      setTransactions((prev) => [newTxWithCategoryName, ...prev])

      // reset formulára
      setAmount('')
      setNote('')
    } catch (err) {
      console.error(err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteTransaction = async (id) => {
    if (!window.confirm('Naozaj chcete zmazať túto transakciu?')) return

    try {
      const res = await fetch(`${API_URL}/api/transactions/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })

      if (res.status === 401) {
        localStorage.removeItem('token')
        window.location.href = '/login'
        return
      }

      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => null)
        throw new Error(data?.message || 'Mazanie zlyhalo')
      }

      // odfiltrujeme zmazanú transakciu
      setTransactions((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      console.error(err)
      setError(err.message)
    }
  }

  const filteredTransactions =
    filterType === 'ALL'
      ? transactions
      : transactions.filter((t) => t.type === filterType)

  const categoriesForSelectedType = categories.filter((c) => c.type === type)

  return (
    <div>
      <h1>Transakcie</h1>
      <p style={{ marginTop: '0.5rem', marginBottom: '1rem', maxWidth: '600px' }}>
        Na tejto stránke môžete spravovať svoje príjmy a výdavky – pridávať nové transakcie
        a pozerať si ich prehľad.
      </p>

      {error && (
        <div
          style={{
            marginBottom: '1rem',
            padding: '0.75rem 1rem',
            backgroundColor: '#fee2e2',
            color: '#991b1b',
            borderRadius: '0.5rem',
          }}
        >
          {error}
        </div>
      )}

      {/* FORMULÁR NA PRIDANIE TRANSAKCIE */}
      <section
        style={{
          marginBottom: '2rem',
          padding: '1rem 1.25rem',
          backgroundColor: 'white',
          borderRadius: '0.75rem',
          boxShadow: '0 5px 15px rgba(0,0,0,0.04)',
          maxWidth: '700px',
        }}
      >
        <h2 style={{ marginBottom: '0.75rem' }}>Pridať transakciu</h2>
        <form
          onSubmit={handleAddTransaction}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '0.75rem 1rem',
            alignItems: 'flex-end',
          }}
        >
          <div>
            <label style={labelStyle}>
              Suma (€)
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                style={inputStyle}
              />
            </label>
          </div>

          <div>
            <label style={labelStyle}>
              Typ
              <select
                value={type}
                onChange={(e) => {
                  setType(e.target.value)
                  // keď zmeníme typ, predvyberieme nejakú kategóriu s týmto typom
                  const first = categories.find((c) => c.type === e.target.value)
                  if (first) setCategoryId(String(first.id))
                }}
                style={inputStyle}
              >
                <option value="INCOME">Príjem</option>
                <option value="EXPENSE">Výdavok</option>
              </select>
            </label>
          </div>

          <div>
            <label style={labelStyle}>
              Dátum
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                style={inputStyle}
              />
            </label>
          </div>

          <div>
            <label style={labelStyle}>
              Kategória
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
                style={inputStyle}
              >
                {categoriesForSelectedType.length === 0 && (
                  <option value="">Najprv vytvorte kategórie</option>
                )}
                {categoriesForSelectedType.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div>
            <label style={labelStyle}>
              Poznámka
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="napr. obed, nájom..."
                style={inputStyle}
              />
            </label>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading || categories.length === 0}
              style={{
                padding: '0.6rem 1rem',
                borderRadius: '0.5rem',
                border: 'none',
                backgroundColor: '#2563eb',
                color: 'white',
                cursor: loading ? 'default' : 'pointer',
                fontWeight: 600,
                width: '100%',
              }}
            >
              {loading ? 'Ukladám...' : 'Pridať'}
            </button>
          </div>
        </form>
      </section>

      {/* FILTER + TABUĽKA TRANSAKCIÍ */}
      <section
        style={{
          padding: '1rem 1.25rem',
          backgroundColor: 'white',
          borderRadius: '0.75rem',
          boxShadow: '0 5px 15px rgba(0,0,0,0.04)',
        }}
      >
        <div
          style={{
            marginBottom: '0.75rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <h2>Prehľad transakcií</h2>
          <div>
            <label style={{ fontSize: '0.9rem', marginRight: '0.5rem' }}>
              Filter:
            </label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              style={inputStyle}
            >
              <option value="ALL">Všetky</option>
              <option value="INCOME">Len príjmy</option>
              <option value="EXPENSE">Len výdavky</option>
            </select>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <p>Žiadne transakcie zatiaľ neexistujú.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '0.9rem',
              }}
            >
              <thead>
                <tr>
                  <th style={thStyle}>Dátum</th>
                  <th style={thStyle}>Typ</th>
                  <th style={thStyle}>Kategória</th>
                  <th style={thStyle}>Suma</th>
                  <th style={thStyle}>Poznámka</th>
                  <th style={thStyle}></th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td style={tdStyle}>
                      {new Date(tx.date).toLocaleDateString('sk-SK')}
                    </td>
                    <td style={tdStyle}>
                      {tx.type === 'INCOME' ? 'Príjem' : 'Výdavok'}
                    </td>
                    <td style={tdStyle}>{tx.category?.name || '-'}</td>
                    <td style={tdStyle}>
                      {tx.type === 'EXPENSE' ? '-' : '+'}
                      {tx.amount.toFixed(2)} €
                    </td>
                    <td style={tdStyle}>{tx.note || '-'}</td>
                    <td style={tdStyle}>
                      <button
                        onClick={() => handleDeleteTransaction(tx.id)}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: '#b91c1c',
                          cursor: 'pointer',
                        }}
                      >
                        Zmazať
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

const labelStyle = {
  fontSize: '0.85rem',
  fontWeight: 500,
}

const inputStyle = {
  width: '100%',
  padding: '0.45rem 0.6rem',
  marginTop: '0.25rem',
  borderRadius: '0.4rem',
  border: '1px solid #d1d5db',
  backgroundColor: '#f9fafb',
}

const thStyle = {
  textAlign: 'left',
  padding: '0.5rem',
  borderBottom: '1px solid #e5e7eb',
  fontWeight: 600,
}

const tdStyle = {
  padding: '0.45rem 0.5rem',
  borderBottom: '1px solid #f3f4f6',
}

export default TransactionsPage
