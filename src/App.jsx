import { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import Sidebar from './components/Sidebar'
import BottomNav from './components/BottomNav'
import Header from './components/Header'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Accounts from './pages/Accounts'
import Transactions from './pages/Transactions'
import Transfers from './pages/Transfers'
import Debts from './pages/Debts'
import Budget from './pages/Budget'
import Analytics from './pages/Analytics'

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [authPage, setAuthPage] = useState('login') // 'login' | 'register'
  const [user, setUser] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    if (token && savedUser) {
      setUser(JSON.parse(savedUser))
    }
  }, [])

  const handleLogin = (userData) => {
    setUser(userData)
    setPage('dashboard')
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setAuthPage('login')
  }

  if (!user) {
    return (
      <>
        <Toaster position="top-right" toastOptions={{ duration: 3000, style: { borderRadius: '12px', background: '#1E293B', color: '#E2E8F0', boxShadow: '0 10px 40px rgba(0,0,0,0.4)' } }} />
        {authPage === 'login'
          ? <Login onLogin={handleLogin} onGoRegister={() => setAuthPage('register')} />
          : <Register onLogin={handleLogin} onGoLogin={() => setAuthPage('login')} />
        }
      </>
    )
  }

  const pages = {
    dashboard: <Dashboard navigate={setPage} user={user} />,
    accounts: <Accounts />,
    transactions: <Transactions />,
    transfers: <Transfers />,
    debts: <Debts />,
    budget: <Budget />,
    analytics: <Analytics />,
  }

  const titles = {
    dashboard: 'Dashboard',
    accounts: 'Hisoblar',
    transactions: 'Tranzaksiyalar',
    transfers: "O'tkazmalar",
    debts: 'Qarzlar',
    budget: 'Byudjet',
    analytics: 'Analitika',
  }

  return (
    <div className="min-h-screen bg-dark-900 text-gray-100">
      <Toaster position="top-right" toastOptions={{ duration: 3000, style: { borderRadius: '12px', background: '#1E293B', color: '#E2E8F0', boxShadow: '0 10px 40px rgba(0,0,0,0.4)' } }} />
      <Sidebar page={page} setPage={setPage} onLogout={handleLogout} user={user} />
      <main className="lg:ml-64 min-h-screen pb-24 lg:pb-0">
        <Header title={titles[page]} />
        <div key={page} style={{ animation: 'slideUp 0.2s ease-out' }}>
          {pages[page]}
        </div>
      </main>
      <BottomNav page={page} setPage={setPage} />
    </div>
  )
}
