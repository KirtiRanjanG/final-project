import { useAuth } from '../context/AuthContext'
import ProfileDropdown from './ProfileDropdown'

export default function Navbar({ title }) {
  const { user } = useAuth()

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex justify-between items-center sticky top-0 z-40">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-sm">CBT</span>
        </div>
        <div>
          <h1 className="font-bold text-gray-800 text-sm leading-none">AI-CBT Platform</h1>
          {title && <p className="text-xs text-gray-400 mt-0.5">{title}</p>}
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Notification bell placeholder */}
        <button className="relative text-gray-400 hover:text-gray-600">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        </button>

        <ProfileDropdown />
      </div>
    </nav>
  )
}