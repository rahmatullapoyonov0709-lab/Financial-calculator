import { useState } from 'react'
import { Landmark, Mail, Lock, User, ArrowRight, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../api'

export default function Register({ onLogin, onGoLogin }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) { toast.error('Barcha maydonlarni to\'ldiring'); return }
    if (form.password.length < 6) { toast.error('Parol kamida 6 belgi bo\'lishi kerak'); return }
    if (form.password !== form.confirm) { toast.error('Parollar mos emas'); return }
    setLoading(true)
    try {
      const res = await api.post('/auth/register', { name: form.name, email: form.email, password: form.password })
      localStorage.setItem('token', res.data.accessToken)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      toast.success('Hisob yaratildi! 🎉')
      onLogin(res.data.user)
    } catch (err) {
      toast.error(err.message || 'Xato')
    } finally {
      setLoading(false)
    }
  }

  const F = (k) => ({ value: form[k], onChange: e => setForm({ ...form, [k]: e.target.value }) })

  return (
    <div className="min-h-screen flex bg-dark-900">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-purple-600 via-primary-500 to-primary-600 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-300 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-8">
            <Landmark className="w-7 h-7" />
          </div>
          <h1 className="text-4xl font-bold mb-4">FinTrack</h1>
          <p className="text-lg text-white/80 max-w-md leading-relaxed">Moliyaviy erkinligingiz shu yerdan boshlanadi.</p>
          <div className="mt-10 space-y-3 text-white/80 text-sm">
            <p>✅ Bepul ro'yxatdan o'tish</p>
            <p>🔒 Ma'lumotlaringiz himoyada</p>
            <p>📱 Istalgan qurilmadan kirish</p>
            <p>🚀 Darhol foydalanish mumkin</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="bg-dark-800 rounded-3xl shadow-2xl p-8 border border-gray-700/50">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-white">Hisob yaratish 🚀</h2>
              <p className="text-sm text-gray-400 mt-2">Bir daqiqada boshlang</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Ism</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input type="text" placeholder="Ismingiz" {...F('name')}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-700 bg-dark-900 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/50" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input type="email" placeholder="email@example.com" {...F('email')}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-700 bg-dark-900 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/50" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Parol</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input type={showPw ? 'text' : 'password'} placeholder="Kamida 6 belgi" {...F('password')}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-700 bg-dark-900 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/50" />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Parolni tasdiqlang</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input type="password" placeholder="Parolni qayta kiriting" {...F('confirm')}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-700 bg-dark-900 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/50" />
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-xl font-medium text-sm transition-all shadow-lg shadow-primary-500/25 disabled:opacity-50 mt-2">
                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Ro'yxatdan o'tish <ArrowRight className="w-4 h-4" /></>}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-500">
              Hisob bormi?{' '}
              <button onClick={onGoLogin} className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                Kirish
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
