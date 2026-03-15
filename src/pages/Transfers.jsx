import { useState } from 'react'
import { Plus, X, ArrowLeftRight, ArrowRight, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { ACCOUNTS, formatCurrency } from '../data/mock'

const INITIAL_TRANSFERS = [
  { id: '1', from: ACCOUNTS[1], to: ACCOUNTS[0], fromAmount: 1000000, toAmount: 1000000, date: '2025-01-15', note: 'Naqd pul olish' },
  { id: '2', from: ACCOUNTS[1], to: ACCOUNTS[2], fromAmount: 6450000, toAmount: 500, date: '2025-01-05', note: 'Dollar sotib olish' },
]

export default function Transfers() {
  const [transfers, setTransfers] = useState(INITIAL_TRANSFERS)
  const [accounts] = useState(ACCOUNTS)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [form, setForm] = useState({
    fromAccountId: ACCOUNTS[0].id,
    toAccountId: ACCOUNTS[1].id,
    fromAmount: '',
    exchangeRate: '1',
    date: new Date().toISOString().split('T')[0],
    note: '',
  })

  const fromAccount = accounts.find(a => a.id === form.fromAccountId)
  const toAccount = accounts.find(a => a.id === form.toAccountId)
  const isDifferentCurrency = fromAccount && toAccount && fromAccount.currency !== toAccount.currency
  const toAmount = parseFloat(form.fromAmount || 0) * parseFloat(form.exchangeRate || 1)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.fromAmount) {
      toast.error('Summani kiriting!')
      return
    }
    if (form.fromAccountId === form.toAccountId) {
      toast.error('Bir xil hisobga o\'tkazma qilib bo\'lmaydi!')
      return
    }

    const newTransfer = {
      id: 't' + Date.now(),
      from: fromAccount,
      to: toAccount,
      fromAmount: parseFloat(form.fromAmount),
      toAmount: toAmount,
      date: form.date,
      note: form.note,
    }
    setTransfers([newTransfer, ...transfers])
    toast.success('O\'tkazma amalga oshirildi! 🔄')
    setModalOpen(false)
    setForm({
      fromAccountId: ACCOUNTS[0].id,
      toAccountId: ACCOUNTS[1].id,
      fromAmount: '',
      exchangeRate: '1',
      date: new Date().toISOString().split('T')[0],
      note: '',
    })
  }

  const handleDelete = (id) => {
    setTransfers(transfers.filter(t => t.id !== id))
    setDeleteConfirm(null)
    toast.success('O\'tkazma o\'chirildi')
  }

  return (
    <div className="p-4 lg:p-6 space-y-4">

      {/* Tez o'tkazma kartochkasi */}
      <div className="bg-gradient-to-br from-primary-50 to-purple-50 dark:from-primary-500/5 dark:to-purple-500/5 rounded-2xl border border-primary-100 dark:border-primary-500/20 p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Tez o'tkazma</h3>
            <p className="text-sm text-gray-500">{accounts.length} ta hisob mavjud</p>
          </div>
          <button onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl font-medium text-sm shadow-lg shadow-primary-500/25 transition-all">
            <Plus className="w-4 h-4"/> O'tkazma
          </button>
        </div>
      </div>

      {/* Tarix */}
      <div className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-100 dark:border-gray-700/50 overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-700/50">
          <h3 className="font-semibold text-gray-900 dark:text-white">Tarix</h3>
        </div>

        {transfers.length === 0 ? (
          <div className="p-10 text-center text-gray-400 text-sm">O'tkazma topilmadi</div>
        ) : transfers.map(tr => (
          <div key={tr.id} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors border-b border-gray-50 dark:border-gray-800 last:border-0 group">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-500/10 flex items-center justify-center">
                <ArrowLeftRight className="w-5 h-5 text-primary-500"/>
              </div>
              <div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-gray-900 dark:text-white">{tr.from.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-400"/>
                  <span className="font-medium text-gray-900 dark:text-white">{tr.to.name}</span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{tr.date}{tr.note ? ` · ${tr.note}` : ''}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-semibold font-mono text-danger-600">
                  -{formatCurrency(tr.fromAmount, tr.from.currency)}
                </p>
                {tr.from.currency !== tr.to.currency && (
                  <p className="text-xs font-mono text-success-600 mt-0.5">
                    +{formatCurrency(tr.toAmount, tr.to.currency)}
                  </p>
                )}
              </div>
              <button onClick={() => setDeleteConfirm(tr)}
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-danger-50 text-gray-400 hover:text-danger-500 transition-all">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* O'tkazma Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Yangi o'tkazma</h3>
              <button onClick={() => setModalOpen(false)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Qayerdan */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">📤 Qayerdan</label>
                <select value={form.fromAccountId} onChange={e => setForm({...form, fromAccountId: e.target.value})}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-dark-800 px-4 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30">
                  {accounts.map(a => (
                    <option key={a.id} value={a.id}>{a.name} — {formatCurrency(a.balance, a.currency)}</option>
                  ))}
                </select>
              </div>

              {/* Qayerga */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">📥 Qayerga</label>
                <select value={form.toAccountId} onChange={e => setForm({...form, toAccountId: e.target.value})}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-dark-800 px-4 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30">
                  {accounts.filter(a => a.id !== form.fromAccountId).map(a => (
                    <option key={a.id} value={a.id}>{a.name} ({a.currency})</option>
                  ))}
                </select>
              </div>

              {/* Summa */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Summa {fromAccount ? `(${fromAccount.currency})` : ''}
                </label>
                <input type="number" placeholder="0" value={form.fromAmount}
                  onChange={e => setForm({...form, fromAmount: e.target.value})}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-dark-800 px-4 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30" />
              </div>

              {/* Valyuta kursi - faqat boshqa valyuta bo'lsa */}
              {isDifferentCurrency && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Valyuta kursi (1 {fromAccount?.currency} = ? {toAccount?.currency})
                  </label>
                  <input type="number" placeholder="Masalan: 12900" value={form.exchangeRate}
                    onChange={e => setForm({...form, exchangeRate: e.target.value})}
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-dark-800 px-4 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30" />
                </div>
              )}

              {/* Preview */}
              {form.fromAmount > 0 && fromAccount && toAccount && (
                <div className="p-4 rounded-xl bg-primary-50 dark:bg-primary-500/10 border border-primary-100 dark:border-primary-500/20">
                  <div className="flex items-center justify-between">
                    <div className="text-center">
                      <p className="text-xs text-gray-500 mb-1">Jo'natiladi</p>
                      <p className="text-base font-bold text-danger-600">-{formatCurrency(form.fromAmount, fromAccount.currency)}</p>
                      <p className="text-xs text-gray-400">{fromAccount.name}</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-primary-400" />
                    <div className="text-center">
                      <p className="text-xs text-gray-500 mb-1">Qabul qilinadi</p>
                      <p className="text-base font-bold text-success-600">+{formatCurrency(toAmount, toAccount.currency)}</p>
                      <p className="text-xs text-gray-400">{toAccount.name}</p>
                    </div>
                  </div>
                  {isDifferentCurrency && (
                    <p className="text-center text-xs text-gray-400 mt-2">
                      Kurs: 1 {fromAccount.currency} = {form.exchangeRate} {toAccount.currency}
                    </p>
                  )}
                </div>
              )}

              {/* Sana va izoh */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Sana</label>
                  <input type="date" value={form.date}
                    onChange={e => setForm({...form, date: e.target.value})}
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-dark-800 px-4 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Izoh</label>
                  <input type="text" placeholder="Ixtiyoriy..." value={form.note}
                    onChange={e => setForm({...form, note: e.target.value})}
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-dark-800 px-4 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30" />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  Bekor
                </button>
                <button type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium transition-colors">
                  O'tkazish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* O'chirish tasdiqi */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-full bg-danger-50 flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-7 h-7 text-danger-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">O'tkazmani o'chirish</h3>
              <p className="text-sm text-gray-500">
                <strong>{deleteConfirm.from?.name} → {deleteConfirm.to?.name}</strong> o'tkazmasini o'chirmoqchimisiz?
              </p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 transition-colors">
                Bekor
              </button>
              <button onClick={() => handleDelete(deleteConfirm.id)}
                className="flex-1 py-2.5 rounded-xl bg-danger-500 hover:bg-danger-600 text-white text-sm font-medium transition-colors">
                O'chirish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
