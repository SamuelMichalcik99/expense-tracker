import { useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [type, setType] = useState('EXPENSE')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const token = localStorage.getItem('token')

  if (!token) {
    window.location.href = '/login'
  }

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }

  // Načítanie kategórií po otvorení stránky
  useEffect(() => {
    const loadCategories = async () => {
      try {
        setLoading(true)
        setError('')

        const res = await fetch(`${API_URL}/api/categories`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (res.status === 401) {
          localStorage.removeItem('token')
          window.location.href = '/login'
          return
        }

        const data = await res.json()
        setCategories(data)
      } catch (err) {
        console.error(err)
        setError('Nepodarilo sa načítať kategórie')
      } finally {
        setLoading(false)
      }
    }

    loadCategories()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleAddCategory = async (e) => {
    e.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('Názov kategórie je povinný')
      return
    }

    try {
      setLoading(true)

      const res = await fetch(`${API_URL}/api/categories`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ name: name.trim(), type }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => null)
        throw new Error(data?.message || 'Nepodarilo sa vytvoriť kategóriu')
      }

      const newCat = await res.json()

      setCategories((prev) => [...prev, newCat])
      setName('')
    } catch (err) {
      console.error(err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Naozaj chcete zmazať túto kategóriu?')) return

    try {
      const res = await fetch(`${API_URL}/api/categories/${id}`, {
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
        throw new Error(data?.message || 'Mazanie kategórie zlyhalo')
      }

      setCategories((prev) => prev.filter((c) => c.id !== id))
    } catch (err) {
      console.error(err)
      setError(err.message)
    }
  }

  const incomeCategories = categories.filter((c) => c.type === 'INCOME')
  const expenseCategories = categories.filter((c) => c.type === 'EXPENSE')

  return (
    <div>
      <h1>Kategórie</h1>
      <p style={{ marginTop: '0.5rem', marginBottom: '1rem', maxWidth: '600px' }}>
        Tu môžete vytvárať a spravovať kategórie príjmov a výdavkov. Následne ich budete
        používať pri vytváraní transakcií.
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

      {/* FORMULÁR NA PRIDANIE KATEGÓRIE */}
      <section
        style={{
          marginBottom: '2rem',
          padding: '1rem 1.25rem',
          backgroundColor: 'white',
          borderRadius: '0.75rem',
          boxShadow: '0 5px 15px rgba(0,0,0,0.04)',
          maxWidth: '600px',
        }}
      >
        <h2 style={{ marginBottom: '0.75rem' }}>Pridať kategóriu</h2>
        <form
          onSubmit={handleAddCategory}
          style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1.5fr auto',
            gap: '0.75rem',
            alignItems: 'flex-end',
          }}
        >
          <div>
            <label style={labelStyle}>
              Názov kategórie
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={inputStyle}
                placeholder="napr. Jedlo, Bývanie..."
              />
            </label>
          </div>

          <div>
            <label style={labelStyle}>
              Typ
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                style={inputStyle}
              >
                <option value="EXPENSE">Výdavok</option>
                <option value="INCOME">Príjem</option>
              </select>
            </label>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '0.6rem 1rem',
                borderRadius: '0.5rem',
                border: 'none',
                backgroundColor: '#2563eb',
                color: 'white',
                cursor: loading ? 'default' : 'pointer',
                fontWeight: 600,
                whiteSpace: 'nowrap',
              }}
            >
              {loading ? 'Ukladám...' : 'Pridať'}
            </button>
          </div>
        </form>
      </section>

      {/* ZOZNAM KATEGÓRIÍ */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '1rem',
        }}
      >
        <div
          style={{
            padding: '1rem 1.25rem',
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            boxShadow: '0 5px 15px rgba(0,0,0,0.04)',
          }}
        >
          <h3>Výdavkové kategórie</h3>
          {expenseCategories.length === 0 ? (
            <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
              Zatiaľ nemáte žiadne kategórie výdavkov.
            </p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, marginTop: '0.75rem' }}>
              {expenseCategories.map((cat) => (
                <li
                  key={cat.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.4rem 0',
                    borderBottom: '1px solid #f3f4f6',
                  }}
                >
                  <span>{cat.name}</span>
                  <button
                    onClick={() => handleDeleteCategory(cat.id)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      color: '#b91c1c',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                    }}
                  >
                    Zmazať
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div
          style={{
            padding: '1rem 1.25rem',
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            boxShadow: '0 5px 15px rgba(0,0,0,0.04)',
          }}
        >
          <h3>Príjmové kategórie</h3>
          {incomeCategories.length === 0 ? (
            <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
              Zatiaľ nemáte žiadne kategórie príjmov.
            </p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, marginTop: '0.75rem' }}>
              {incomeCategories.map((cat) => (
                <li
                  key={cat.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.4rem 0',
                    borderBottom: '1px solid #f3f4f6',
                  }}
                >
                  <span>{cat.name}</span>
                  <button
                    onClick={() => handleDeleteCategory(cat.id)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      color: '#b91c1c',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                    }}
                  >
                    Zmazať
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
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

export default CategoriesPage

