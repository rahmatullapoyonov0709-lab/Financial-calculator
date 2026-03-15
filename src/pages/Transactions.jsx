import { useState, useEffect } from 'react'
import { Plus, X, TrendingUp, TrendingDown } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../api'

const fmt = (n, cur = 'UZS') => cur === 'USD' ? `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : `${Number(n).toLocaleString('uz-UZ')} ${cur}`

const CAT_ICONS = {
  'Oziq-ovqat': '🛒', 'Transport': '🚕', 'Kommunal': '⚡',
  'Soglik': '💊', 'Kiyim': '👗', 'Restoran': '🍔',
  'Kengil ochar': '🎬', 'Talim': '📚', 'Aloqa': '📱',
  'Sayohat': '✈️', 'Boshqa': '📦', 'Ish haqi': '💼',
  'Frilanserlik': '💻', 'Investitsiya': '📈', 'Boshqa daromad': '💵',
}
const getIcon = (name) => CAT_ICONS[name] || '📌'

export default function Transactions() {
  const [transactions, setTransactions] = useState([])
  const [accounts, setAccounts] = useState([])
  const [categories, setCategories] = useState([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    type: 'EXPENSE', amount: '', accountId: '', categoryId: '', description: '',
    date: new Date().toISOString().split('T')[0]
  })

  const load = async () => {
    try {
      const [t, a, c] = await Promise.all([
        api.get('/transactions?limit=50' + (filter ? `&type=${filter}` : '')),
        api.get('/accounts'),
        api.get('/categories'),
      ])
      setTransactions(t.data.transactions)
      setAccounts(a.data.accounts)
      setCategories(c.data.categories)
      if (!form.accountId && a.data.accounts.length > 0) {
        setForm(f => ({ ...f, accountId: a.data.accounts[0].id }))
      }
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [filter])

  const currentCats = categories.filter(c => c.type === form.type)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.amount || !form.accountId || !form.categoryId) {
      toast.error("Barcha maydonlarni to'ldiring!")
      return
    }
    setSaving(true)
    try {
      await api.post('/transactions', {
        type: form.type, amount: parseFloat(form.amount),
        accountId: form.accountId, categoryId: form.categoryId,
        description: form.description, date: form.date
      })
      toast.success(form.type === 'INCOME' ? "Daromad qo'shildi 💰" : "Xarajat qo'shildi 📝")
      setModalOpen(false)
      setForm({ type: 'EXPENSE', amount: '', accountId: accounts[0]?.id || '', categoryId: '', description: '', date: new Date().toISOString().split('T')[0] })
      await load()
    } catch (e) { toast.error(e.message) }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    try {
      await api.delete('/transactions/' + id)
      toast.success("O'chirildi")
      await load()
    } catch (e) { toast.error(e.message) }
  }

  if (loading) return <div className="p-6 flex justify-center"><div className="w-8 h-8 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" /></div>

  return (
    <div className="p-4 lg:p-6 space-y-4">
      <div className="bg-dark-800 rounded-2xl border border-gray-700/50 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex gap-2">
            {[{ v: '', l: 'Barchasi' }, { v: 'INCOME', l: 'Daromad' }, { v: 'EXPENSE', l: 'Xarajat' }].map(f => (
              <button key={f.v} onClick={() => setFilter(f.v)}
                className={"px-3 py-1.5 rounded-lg text-xs font-medium transition-colors " + (filter === f.v ? (f.v === 'INCOME' ? 'bg-success-500 text-white' : f.v === 'EXPENSE' ? 'bg-danger-500 text-white' : 'bg-primary-500 text-white') : 'bg-gray-700/50 text-gray-400 hover:bg-gray-700')}>
                {f.l}
              </button>
            ))}
          </div>
          <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-sm font-medium transition-all shadow-lg shadow-primary-500/25">
            <Plus className="w-4 h-4" /> Yangi
          </button>
        </div>
      </div>

      <div className="bg-dark-800 rounded-2xl border border-gray-700/50 overflow-hidden">
        {transactions.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-4xl mb-3">📊</p>
            <p className="text-gray-500 text-sm">Hali tranzaksiya yo'q</p>
            <button onClick={() => setModalOpen(true)} className="mt-3 text-primary-400 text-sm hover:text-primary-300">+ Birinchisini qo'shing</button>
          </div>
        ) : transactions.map(tx => (
          <div key={tx.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-700/10 transition-colors border-b border-gray-800/50 last:border-0 group">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg" style={{ backgroundColor: (tx.category_color || '#6366F1') + '18' }}>
                {getIcon(tx.category_name)}
              </div>
              <div>
                <p className="text-sm font-medium text-white">{tx.category_name}</p>
                <p className="text-xs text-gray-500">{tx.account_name} · {tx.description} · {tx.date?.split('T')[0]}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={"text-sm font-semibold font-mono " + (tx.type === 'INCOME' ? 'text-success-400' : 'text-danger-400')}>
                {tx.type === 'INCOME' ? '+' : '-'}{fmt(tx.amount, tx.account_currency)}
              </span>
              <button onClick={() => handleDelete(tx.id)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-danger-500/10 text-gray-500 hover:text-danger-400 transition-all">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-dark-800 rounded-2xl shadow-2xl w-full max-w-md border border-gray-700/50 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700/50 sticky top-0 bg-dark-800">
              <h3 className="text-lg font-semibold text-white">Yangi tranzaksiya</h3>
              <button onClick={() => setModalOpen(false)} className="p-2 rounded-xl hover:bg-gray-700/50"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setForm({ ...form, type: 'EXPENSE', categoryId: '' })}
                  className={"flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium border-2 transition-all " + (form.type === 'EXPENSE' ? 'border-danger-500 bg-danger-500/10 text-danger-400' : 'border-gray-700 text-gray-500')}>
                  <TrendingDown className="w-4 h-4" /> Xarajat
                </button>
                <button type="button" onClick={() => setForm({ ...form, type: 'INCOME', categoryId: '' })}
                  className={"flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium border-2 transition-all " + (form.type === 'INCOME' ? 'border-success-500 bg-success-500/10 text-success-400' : 'border-gray-700 text-gray-500')}>
                  <TrendingUp className="w-4 h-4" /> Daromad
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Summa</label>
                <input type="number" placeholder="0" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}
                  className="w-full rounded-xl border border-gray-700 bg-dark-900 px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
                  style={{ MozAppearance: 'textfield', WebkitAppearance: 'none' }} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Hisob</label>
                <select value={form.accountId} onChange={e => setForm({ ...form, accountId: e.target.value })}
                  className="w-full rounded-xl border border-gray-700 bg-dark-900 px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30">
                  <option value="">Tanlang...</option>
                  {accounts.map(a => <option key={a.id} value={a.id}>{a.name} ({a.currency})</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Kategoriya</label>
                <select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}
                  className="w-full rounded-xl border border-gray-700 bg-dark-900 px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30">
                  <option value="">Tanlang...</option>
                  {currentCats.map(c => <option key={c.id} value={c.id}>{getIcon(c.name)} {c.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Izoh (ixtiyoriy)</label>
                <input type="text" placeholder="Masalan: Haftalik bozor" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-gray-700 bg-dark-900 px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Sana</label>
                <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full rounded-xl border border-gray-700 bg-dark-900 px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30" />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-2.5 rounded-xl border border-gray-700 text-sm text-gray-400 hover:bg-gray-700/50 transition-colors">Bekor</button>
                <button type="submit" disabled={saving} className="flex-1 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium transition-colors disabled:opacity-50">{saving ? '...' : "Qo'shish"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
