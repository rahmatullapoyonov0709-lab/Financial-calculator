import { LayoutDashboard, Wallet, ArrowUpDown, ArrowLeftRight, Receipt, PiggyBank, BarChart3, LogOut, Landmark } from 'lucide-react'

const NAV = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { id: 'accounts', icon: Wallet, label: 'Hisoblar' },
  { id: 'transactions', icon: ArrowUpDown, label: 'Tranzaksiyalar' },
  { id: 'transfers', icon: ArrowLeftRight, label: "O'tkazmalar" },
  { id: 'debts', icon: Receipt, label: 'Qarzlar' },
  { id: 'budget', icon: PiggyBank, label: 'Byudjet' },
  { id: 'analytics', icon: BarChart3, label: 'Analitika' },
]

export default function Sidebar({ page, setPage, onLogout, user }) {
  return (
    <aside className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-64 bg-dark-800 border-r border-gray-700/50 z-40">
      <div className="px-6 py-6 border-b border-gray-700/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center shadow-lg shadow-primary-500/30">
            <Landmark className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">FinTrack</h1>
            <p className="text-[10px] text-gray-400 -mt-0.5">Moliyaviy boshqaruv</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map((item) => (
          <button
            key={item.id}
            onClick={() => setPage(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all group
              ${page === item.id
                ? 'bg-primary-500/10 text-primary-400 shadow-sm'
                : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
              }`}
          >
            <item.icon className="w-5 h-5 transition-transform group-hover:scale-110" />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-gray-700/50">
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-700/30">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-white text-sm font-bold">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name || 'Foydalanuvchi'}</p>
            <p className="text-[11px] text-gray-400 truncate">{user?.email || ''}</p>
          </div>
          <button onClick={onLogout} className="p-1.5 rounded-lg text-gray-400 hover:text-danger-500 hover:bg-danger-500/10 transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
