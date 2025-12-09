import { NavLink, Outlet, useNavigate } from 'react-router-dom'

function AppLayout() {
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <div style={styles.appContainer}>
      {/* LEFT SIDEBAR */}
      <aside style={styles.sidebar}>
        <div style={styles.logoArea}>
          <div style={styles.logoCircle}>€</div>
          <div>
            <div style={styles.appName}>Expense Tracker</div>
            <div style={styles.appSubtitle}>FEI projekt</div>
          </div>
        </div>

        <nav style={styles.nav}>
          <NavLink
            to="/"
            end
            style={({ isActive }) =>
              isActive ? { ...styles.navItem, ...styles.navItemActive } : styles.navItem
            }
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/transactions"
            style={({ isActive }) =>
              isActive ? { ...styles.navItem, ...styles.navItemActive } : styles.navItem
            }
          >
            Transakcie
          </NavLink>
          <NavLink
            to="/categories"
            style={({ isActive }) =>
              isActive ? { ...styles.navItem, ...styles.navItemActive } : styles.navItem
            }
          >
            Kategórie
          </NavLink>
        </nav>

        <button onClick={handleLogout} style={styles.logoutButton}>
          Odhlásiť sa
        </button>
      </aside>

      {/* RIGHT MAIN CONTENT */}
      <main style={styles.mainContent}>
        <Outlet />
      </main>
    </div>
  )
}

const styles = {
  appContainer: {
    display: 'flex',
    minHeight: '100vh',
    width: '100%',
    backgroundColor: '#f3f4f6',
  },
  sidebar: {
    width: '230px',
    backgroundColor: '#111827',
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    padding: '1.5rem 1rem',
  },
  logoArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '2rem',
  },
  logoCircle: {
    width: '36px',
    height: '36px',
    borderRadius: '999px',
    backgroundColor: '#2563eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
  },
  appName: {
    fontSize: '1rem',
    fontWeight: '600',
  },
  appSubtitle: {
    fontSize: '0.8rem',
    color: '#9ca3af',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    flex: 1,
  },
  navItem: {
    padding: '0.6rem 0.8rem',
    borderRadius: '0.5rem',
    color: '#e5e7eb',
    textDecoration: 'none',
    fontSize: '0.95rem',
    cursor: 'pointer',
  },
  navItemActive: {
    backgroundColor: '#1f2937',
    color: '#ffffff',
    fontWeight: '600',
  },
  logoutButton: {
    marginTop: '1rem',
    padding: '0.6rem 0.8rem',
    borderRadius: '0.5rem',
    border: '1px solid #4b5563',
    backgroundColor: 'transparent',
    color: '#e5e7eb',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  mainContent: {
    flex: 1,
    padding: '2rem',
    backgroundColor: '#f3f4f6',
  },
}

export default AppLayout
