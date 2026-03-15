import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Wallet, Receipt, ChevronRight, ArrowLeftRight, Target } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { api } from '../api'

const fmt = (n, cur = 'UZS') => {
  if (cur === 'USD') return `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
  return `${Number(n).toLocaleString('uz-UZ')} UZS`
}

export default function Dashboard({ navigate, user }) {
  const [summary, setSummary] = useState(null)
  const [chartData, setChartData] = useState([])
  const [recentTx, setRecentTx] = useState([])
  const [budgets, setBudgets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [s, p, t, b] = await Promise.all([
          api.get('/analytics/summary'),
          api.get('/analytics/by-period?period=monthly'),
          api.get('/transactions?limit=5'),
          api.get('/budgets'),
        ])
        setSummary(s.data)
        setChartData(p.data.slice(-12).map(d => ({
          period: d.period,
          income: parseFloat(d.income),
          expense: parseFloat(d.expense),
        })))
        setRecentTx(t.data.transactions)
        setBudgets(b.data.budgets.slice(0, 3))
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return (
    <div className="p-6 flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
    </div>
  )

  const totalBalance = summary?.byAccount?.reduce((s, a) => a.currency === 'UZS' ? s + parseFloat(a.balance) : s, 0) || 0

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Greeting */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-400 text-sm">Salom,</p>
          <h2 className="text-xl font-bold text-white">{user?.name} 👋</h2>
        </div>
        <div className="flex gap-2">
          <button onClick={() => navigate('transactions')} className="flex items-center gap-1.5 px-3 py-2 bg-danger-500 hover:bg-danger-600 text-white rounded-lg text-xs font-medium transition-all"><TrendingDown className="w-3.5 h-3.5" /> Xarajat</button>
          <button onClick={() => navigate('transactions')} className="flex items-center gap-1.5 px-3 py-2 bg-success-500 hover:bg-success-600 text-white rounded-lg text-xs font-medium transition-all"><TrendingUp className="w-3.5 h-3.5" /> Daromad</button>
          <button onClick={() => navigate('transfers')} className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-xs font-medium transition-all"><ArrowLeftRight className="w-3.5 h-3.5" /> Transfer</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Jami balans', value: fmt(totalBalance), Icon: Wallet, tc: 'text-primary-400', bg: 'bg-primary-500/10' },
          { label: 'Daromad', value: fmt(summary?.totalIncome || 0), Icon: TrendingUp, tc: 'text-success-400', bg: 'bg-success-500/10' },
          { label: 'Xarajat', value: fmt(summary?.totalExpense || 0), Icon: TrendingDown, tc: 'text-danger-400', bg: 'bg-danger-500/10' },
          { label: 'Tranzaksiyalar', value: summary?.transactionCount + ' ta', Icon: Receipt, tc: 'text-warning-400', bg: 'bg-warning-500/10' },
        ].map((s, i) => (
          <div key={i} className="bg-dark-800 rounded-2xl border border-gray-700/50 p-4 hover:border-gray-600/50 transition-all">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center`}><s.Icon className={`w-4 h-4 ${s.tc}`} /></div>
              <span className="text-xs text-gray-500">{s.label}</span>
            </div>
            <p className={`text-lg font-bold font-mono ${s.tc}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-dark-800 rounded-2xl border border-gray-700/50 p-5">
          <h3 className="font-semibold text-white mb-4">Oylik dinamika</h3>
          {chartData.length === 0 ? (
            <div className="h-60 flex items-center justify-center text-gray-600 text-sm">
              Hali tranzaksiya yo'q
            </div>
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="gi" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10B981" stopOpacity={0.3} /><stop offset="95%" stopColor="#10B981" stopOpacity={0} /></linearGradient>
                    <linearGradient id="ge" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} /><stop offset="95%" stopColor="#EF4444" stopOpacity={0} /></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="period" tick={{ fontSize: 10, fill: '#475569' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#475569' }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${(v / 1e3).toFixed(0)}K` : v} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #334155', background: '#1E293B', color: '#E2E8F0', fontSize: '12px' }} itemStyle={{ color: '#E2E8F0' }} labelStyle={{ color: '#94A3B8' }} formatter={(v, n) => [fmt(v), n === 'income' ? 'Daromad' : 'Xarajat']} />
                  <Area type="monotone" dataKey="income" stroke="#10B981" fill="url(#gi)" strokeWidth={2} dot={false} />
                  <Area type="monotone" dataKey="expense" stroke="#EF4444" fill="url(#ge)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Accounts */}
        <div className="bg-dark-800 rounded-2xl border border-gray-700/50 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">Hisoblar</h3>
            <button onClick={() => navigate('accounts')} className="text-xs text-primary-400 flex items-center gap-0.5 font-medium">Barchasi <ChevronRight className="w-3.5 h-3.5" /></button>
          </div>
          {summary?.byAccount?.length === 0 ? (
            <div className="text-center py-8 text-gray-600 text-sm">Hisob yo'q</div>
          ) : (
            <div className="space-y-2">
              {summary?.byAccount?.map(a => (
                <div key={a.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-800/50 hover:bg-gray-700/30 transition-colors">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{a.type === 'CASH' ? '💵' : a.type === 'BANK_CARD' ? '💳' : '🏦'}</span>
                    <div>
                      <p className="text-sm font-medium text-white">{a.name}</p>
                      <span className="text-[10px] text-gray-500">{a.currency}</span>
                    </div>
                  </div>
                  <span className="text-sm font-mono font-semibold text-white">{fmt(a.balance, a.currency)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent transactions */}
        <div className="bg-dark-800 rounded-2xl border border-gray-700/50 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">So'nggi amallar</h3>
            <button onClick={() => navigate('transactions')} className="text-xs text-primary-400 flex items-center gap-0.5 font-medium">Barchasi <ChevronRight className="w-3.5 h-3.5" /></button>
          </div>
          {recentTx.length === 0 ? (
            <div className="text-center py-8 text-gray-600 text-sm">Hali tranzaksiya yo'q</div>
          ) : (
            <div className="space-y-1">
              {recentTx.map(tx => (
                <div key={tx.id} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-gray-700/20 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center text-base" style={{ backgroundColor: (tx.category_color || '#6366F1') + '18' }}>{tx.category_icon || '📌'}</div>
                    <div>
                      <p className="text-sm font-medium text-white">{tx.category_name}</p>
                      <p className="text-[11px] text-gray-500">{tx.account_name}</p>
                    </div>
                  </div>
                  <span className={`text-sm font-semibold font-mono ${tx.type === 'INCOME' ? 'text-success-400' : 'text-danger-400'}`}>
                    {tx.type === 'INCOME' ? '+' : '-'}{fmt(tx.amount, tx.account_currency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Budgets */}
        <div className="bg-dark-800 rounded-2xl border border-gray-700/50 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-primary-400" />
            <h3 className="font-semibold text-white">Byudjet</h3>
            <button onClick={() => navigate('budget')} className="ml-auto text-xs text-primary-400 flex items-center gap-0.5 font-medium">Barchasi <ChevronRight className="w-3.5 h-3.5" /></button>
          </div>
          {budgets.length === 0 ? (
            <div className="text-center py-8 text-gray-600 text-sm">Byudjet belgilanmagan</div>
          ) : (
            <div className="space-y-4">
              {budgets.map(b => {
                const pct = Math.min(parseFloat(b.usage_percent || 0), 100)
                const color = pct >= 90 ? 'bg-danger-500' : pct >= 70 ? 'bg-warning-500' : 'bg-success-500'
                return (
                  <div key={b.id}>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-sm font-medium text-gray-300">{b.category_icon} {b.category_name}</span>
                      <span className={`text-xs font-bold ${pct >= 90 ? 'text-danger-400' : pct >= 70 ? 'text-warning-400' : 'text-gray-500'}`}>{pct}%</span>
                    </div>
                    <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex justify-between mt-1 text-[11px] text-gray-600">
                      <span>{fmt(b.spent_amount)}</span>
                      <span>{fmt(b.limit_amount || b.budget)}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
