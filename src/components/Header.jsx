import { Bell } from 'lucide-react'

export default function Header({ title }) {
  return (
    <header className="sticky top-0 z-30 bg-dark-800/90 backdrop-blur-xl border-b border-gray-700/50">
      <div className="flex items-center justify-between px-4 lg:px-6 py-3">
        <h1 className="text-xl font-bold text-white">{title}</h1>
        <button className="relative p-2 rounded-xl text-gray-400 hover:text-gray-200 hover:bg-gray-700/50 transition-colors">
          <Bell className="w-5 h-5" />
        </button>
      </div>
    </header>
  )
}
