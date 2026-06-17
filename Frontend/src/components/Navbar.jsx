import { useAuth } from '../context/AuthContext'
import ProfileDropdown from './ProfileDropdown'

export default function Navbar({ title }) {
  const { user } = useAuth()

  return (
    <nav className="bg-[#13151e] border-b border-white/[0.07] px-5 py-3
        flex items-center justify-between sticky top-0 z-40 shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center
            justify-center shrink-0">
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24"
              stroke="white" strokeWidth="2.2">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
        <div>
          <h1 className="font-bold text-white-800 text-sm leading-none">ACADEMIA</h1>
          {title && <p className="text-xs text-white-400 mt-0.5">{title}</p>}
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