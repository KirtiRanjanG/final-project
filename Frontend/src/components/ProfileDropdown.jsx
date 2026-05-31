import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProfileDropdown() {
  const { user, logoutUser } = useAuth()
  const [open, setOpen]      = useState(false)
  const dropdownRef          = useRef(null)
  const navigate             = useNavigate()

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => { logoutUser(); navigate('/login') }

  const initials = `${user?.first_name?.[0] || ''}${user?.last_name?.[0] || ''}`.toUpperCase()
  const profilePicUrl = user?.profile_picture
    ? (user.profile_picture.startsWith('http')
        ? user.profile_picture
        : `http://localhost:8000${user.profile_picture}`)
    : null

  return (
    <div className="relative" ref={dropdownRef}>

      {/* ── Avatar Button ── */}
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-2 hover:opacity-80 transition-opacity focus:outline-none">
        <div className="w-9 h-9 rounded-full overflow-hidden bg-linear-to-br from-violet-500 to-amber-400
          flex items-center justify-center text-white font-bold text-sm ring-2 ring-amber-400/30">
          {profilePicUrl
            ? <img src={profilePicUrl} alt="avatar" className="w-full h-full object-cover" />
            : <span>{initials || '?'}</span>
          }
        </div>
        <span className="text-sm font-medium text-gray-700 hidden sm:block">{user?.first_name}</span>
        <svg className={`w-4 h-4 text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
        </svg>
      </button>

      {/* ── Dropdown Panel ── */}
      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl
          border border-gray-100 z-50 overflow-hidden">

          {/* Header */}
          <div className="bg-linear-to-r from-violet-600 to-indigo-500 px-5 py-4 flex items-center gap-3">
            <div className="w-14 h-14 rounded-full overflow-hidden shrink-0
              bg-white/30 flex items-center justify-center text-white font-bold text-xl
              ring-2 ring-white/50">
              {profilePicUrl
                ? <img src={profilePicUrl} alt="avatar" className="w-full h-full object-cover" />
                : <span>{initials || '?'}</span>
              }
            </div>
            <div className="min-w-0">
              <p className="text-white font-semibold text-base leading-tight truncate">
                {user?.first_name} {user?.last_name}
              </p>
              <p className="text-indigo-200 text-xs mt-0.5 truncate">@{user?.username}</p>
              <span className="inline-block mt-1 bg-white/20 text-white text-xs px-2 py-0.5 rounded-full capitalize">
                {user?.role}
              </span>
            </div>
          </div>

          {/* Details */}
          <div className="px-5 py-4 space-y-3">
            <DetailRow icon="✉️" label="Email"    value={user?.email} />

          {user?.role === 'student' && <>
              <DetailRow icon="🎓" label="Roll No"     value={user?.student_profile?.roll_number} />
              <DetailRow icon="📅" label="Session"     value={user?.student_profile?.session} />
              <DetailRow icon="📖" label="Semester"    value={user?.student_profile?.semester_display} />
              <DetailRow icon="🏛️" label="University"  value={user?.student_profile?.university} />
              <DetailRow icon="🏫" label="College"     value={user?.student_profile?.college} />
              <DetailRow icon="📚" label="Department"  value={user?.student_profile?.department} />
</>}

            {user?.role === 'teacher' && <>
              <DetailRow icon="🪪" label="Teacher ID"  value={user?.teacher_profile?.teacher_id} />
              <DetailRow icon="🎖️" label="Designation" value={user?.teacher_profile?.teacher_role} />
              <DetailRow icon="🏛️" label="University"  value={user?.teacher_profile?.university} />
              <DetailRow icon="🏫" label="College"     value={user?.teacher_profile?.college} />
              <DetailRow icon="📚" label="Department"  value={user?.teacher_profile?.department} />
            </>}
          </div>

          {/* Footer */}
          <div className="border-t border-gray-100 px-5 py-3 flex justify-between items-center">
            <button
              onClick={() => { setOpen(false); navigate(`/${user?.role}/profile/edit`) }}
              className="flex items-center gap-1.5 text-sm text-violet-600 hover:text-violet-700
                font-medium transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
              </svg>
              Edit Profile
            </button>
            <button onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600
                font-medium transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1"/>
              </svg>
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function DetailRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-base mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs text-gray-400 leading-none mb-0.5">{label}</p>
        <p className="text-sm text-gray-800 font-medium truncate">
          {value || <span className="text-gray-400 font-normal italic">Not set</span>}
        </p>
      </div>
    </div>
  )
}