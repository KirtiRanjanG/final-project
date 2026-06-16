import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  getAdminStats,
  getUniversities, createUniversity, deleteUniversity,
  getColleges,     createCollege,    deleteCollege,
  getDepartments,  createDepartment, deleteDepartment,
  getAdminUsers,   toggleUserActive, deleteUser,
} from '../../api/auth'

// ── Icon ──────────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 15 }) => (
  <svg width={size} height={size} fill="none" viewBox="0 0 24 24"
    stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d}/>
  </svg>
)

const ICONS = {
  home:   "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  uni:    "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
  college:"M12 14l9-5-9-5-9 5 9 5z M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z",
  dept:   "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10",
  users:  "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z",
  trash:  "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16",
  plus:   "M12 4v16m8-8H4",
  logout: "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1",
  search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
  check:  "M5 13l4 4L19 7",
  x:      "M6 18L18 6M6 6l12 12",
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, color, icon, sub }) {
  const colors = {
    violet: 'text-violet-400', green: 'text-emerald-400',
    amber:  'text-amber-400',  blue:  'text-blue-400',
    red:    'text-red-400',    gray:  'text-gray-400',
  }
  return (
    <div className="bg-[#13151e] border border-white/[0.07] rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[10px] text-white/35 uppercase tracking-wider font-semibold">
          {label}
        </p>
        <span className="text-xl">{icon}</span>
      </div>
      <p className={`text-2xl font-extrabold leading-none ${colors[color]}`}>{value}</p>
      {sub && <p className="text-[10px] text-white/25 mt-1">{sub}</p>}
    </div>
  )
}

// ── Confirm Dialog ────────────────────────────────────────────────────────────
function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-[#13151e] border border-white/[0.07] rounded-2xl
        p-6 max-w-sm w-full mx-4 shadow-2xl">
        <p className="text-[14px] font-bold text-white mb-2">Confirm Delete</p>
        <p className="text-[13px] text-white/50 mb-5 leading-relaxed">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel}
            className="px-4 py-2 bg-white/5 border border-white/10
              text-white/50 text-[12px] font-semibold rounded-lg
              cursor-pointer hover:bg-white/10 transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm}
            className="px-4 py-2 bg-red-500/20 border border-red-500/30
              text-red-400 text-[12px] font-semibold rounded-lg
              cursor-pointer hover:bg-red-500/30 transition-colors">
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const { user, logoutUser } = useAuth()
  const navigate             = useNavigate()

  const [active,   setActive]   = useState('home')
  const [stats,    setStats]    = useState(null)
  const [confirm,  setConfirm]  = useState(null) // { message, onConfirm }
  const [toast,    setToast]    = useState('')

  // Academic state
  const [universities, setUniversities] = useState([])
  const [colleges,     setColleges]     = useState([])
  const [departments,  setDepartments]  = useState([])
  const [selUni,       setSelUni]       = useState('')
  const [selCol,       setSelCol]       = useState('')

  // Add forms
  const [newUni,  setNewUni]  = useState('')
  const [newCol,  setNewCol]  = useState({ name:'', university_id:'' })
  const [newDept, setNewDept] = useState({ name:'', college_id:'' })

  // Users state
  const [users,       setUsers]       = useState([])
  const [userSearch,  setUserSearch]  = useState('')
  const [userRole,    setUserRole]    = useState('')
  const [userLoading, setUserLoading] = useState(false)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const ic = `w-full bg-[#1a1d28] border border-white/[0.07] rounded-lg px-3 py-2
    text-white text-[12px] placeholder-white/25 outline-none
    focus:border-violet-500/50 transition-colors`

  // Load stats
  useEffect(() => {
    getAdminStats()
      .then(res => setStats(res.data))
      .catch(() => {})
  }, [])

  // Load universities
  useEffect(() => {
    if (active !== 'academic') return
    loadUniversities()
  }, [active])

  const loadUniversities = () => {
    getUniversities()
      .then(res => setUniversities(res.data.universities))
      .catch(() => {})
  }

  const loadColleges = (uniId) => {
    setSelUni(uniId)
    setSelCol('')
    setDepartments([])
    if (!uniId) { setColleges([]); return }
    getColleges({ university_id: uniId })
      .then(res => setColleges(res.data.colleges))
      .catch(() => {})
  }

  const loadDepartments = (colId) => {
    setSelCol(colId)
    if (!colId) { setDepartments([]); return }
    getDepartments({ college_id: colId })
      .then(res => setDepartments(res.data.departments))
      .catch(() => {})
  }

  // Load users
  useEffect(() => {
    if (active !== 'users') return
    loadUsers()
  }, [active, userRole])

  const loadUsers = () => {
    setUserLoading(true)
    getAdminUsers({ role: userRole, search: userSearch })
      .then(res => setUsers(res.data.users))
      .catch(() => {})
      .finally(() => setUserLoading(false))
  }

  // Add university
  const handleAddUniversity = async () => {
    if (!newUni.trim()) return
    try {
      await createUniversity({ name: newUni.trim() })
      setNewUni('')
      loadUniversities()
      showToast('University added!')
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to add university.')
    }
  }

  // Add college
  const handleAddCollege = async () => {
    if (!newCol.name.trim() || !newCol.university_id) return
    try {
      await createCollege(newCol)
      setNewCol({ name:'', university_id: newCol.university_id })
      loadColleges(newCol.university_id)
      showToast('College added!')
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to add college.')
    }
  }

  // Add department
  const handleAddDept = async () => {
    if (!newDept.name.trim() || !newDept.college_id) return
    try {
      await createDepartment(newDept)
      setNewDept({ name:'', college_id: newDept.college_id })
      loadDepartments(newDept.college_id)
      showToast('Department added!')
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to add department.')
    }
  }

  // Delete with confirm
  const askDelete = (message, onConfirm) => {
    setConfirm({ message, onConfirm })
  }

  const handleDeleteUni = (id, name) => {
    askDelete(
      `Delete university "${name}"? This will also delete all its colleges and departments.`,
      async () => {
        try {
          await deleteUniversity(id)
          loadUniversities()
          setColleges([])
          setDepartments([])
          showToast('University deleted.')
        } catch { showToast('Failed to delete.') }
        setConfirm(null)
      }
    )
  }

  const handleDeleteCollege = (id, name) => {
    askDelete(
      `Delete college "${name}"? This will also delete all its departments.`,
      async () => {
        try {
          await deleteCollege(id)
          loadColleges(selUni)
          setDepartments([])
          showToast('College deleted.')
        } catch { showToast('Failed to delete.') }
        setConfirm(null)
      }
    )
  }

  const handleDeleteDept = (id, name) => {
    askDelete(
      `Delete department "${name}"?`,
      async () => {
        try {
          await deleteDepartment(id)
          loadDepartments(selCol)
          showToast('Department deleted.')
        } catch { showToast('Failed to delete.') }
        setConfirm(null)
      }
    )
  }

  const handleToggleUser = async (id, isActive) => {
    try {
      await toggleUserActive(id, { is_active: !isActive })
      loadUsers()
      showToast(`User ${isActive ? 'deactivated' : 'activated'}.`)
    } catch { showToast('Failed to update user.') }
  }

  const handleDeleteUser = (id, name) => {
    askDelete(
      `Delete user "${name}"? This cannot be undone.`,
      async () => {
        try {
          await deleteUser(id)
          loadUsers()
          showToast('User deleted.')
        } catch { showToast('Failed to delete user.') }
        setConfirm(null)
      }
    )
  }

  const NAV = [
    { id:'home',     label:'Overview',     icon:ICONS.home    },
    { id:'academic', label:'Academic',     icon:ICONS.uni     },
    { id:'users',    label:'Users',        icon:ICONS.users   },
  ]

  const initials = `${user?.first_name?.[0]||''}${user?.last_name?.[0]||''}`.toUpperCase()

  return (
    <div className="flex h-screen bg-[#0c0e14] overflow-hidden"
      style={{ fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing:border-box; }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-thumb { background:rgba(255,255,255,0.1); border-radius:99px; }
        @keyframes fadeSlide {
          from { opacity:0; transform:translateY(6px); }
          to   { opacity:1; transform:translateY(0); }
        }
        .pg { animation: fadeSlide .2s ease both; }
        @keyframes slideUp {
          from { opacity:0; transform:translateY(12px); }
          to   { opacity:1; transform:translateY(0); }
        }
        .toast { animation: slideUp .2s ease both; }
      `}</style>

      {/* ── SIDEBAR ── */}
      <div className="w-50 bg-[#13151e] border-r border-white/[0.07]
        flex flex-col shrink-0">

        {/* Logo */}
        <div className="px-4 py-4.5 border-b border-white/[0.07]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center
              justify-center shrink-0">
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24"
                stroke="white" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
              </svg>
            </div>
            <div>
              <p className="text-[13px] font-bold text-white leading-none">Academia</p>
              <p className="text-[10px] text-red-400 mt-0.5 font-semibold">Admin Portal</p>
            </div>
          </div>
        </div>

        {/* Admin info */}
        {/* <div className="px-4 py-3 border-b border-white/[0.07] flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-linear-to-br from-red-500
            to-amber-500 flex items-center justify-center
            text-white font-bold text-sm shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-semibold text-white truncate leading-tight">
              {user?.first_name} {user?.last_name}
            </p>
            <p className="text-[10px] text-red-400/70 mt-0.5">Administrator</p>
          </div>
        </div> */}

        {/* Nav */}
        <nav className="flex-1 px-2.5 py-3 flex flex-col gap-0.5">
          {NAV.map(n => (
            <button key={n.id} onClick={() => setActive(n.id)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg w-full
                text-left text-[12.5px] font-medium transition-all border-0
                relative cursor-pointer
                ${active === n.id
                  ? 'bg-red-500/15 text-red-400'
                  : 'text-white/40 hover:bg-white/5 hover:text-white/70 bg-transparent'}`}>
              {active === n.id && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2
                  w-0.75 h-[55%] bg-red-500 rounded-r-full"/>
              )}
              <Icon d={n.icon} size={15}/>
              {n.label}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-4 py-3 border-t border-white/[0.07]">
          <button
            onClick={() => { logoutUser(); navigate('/login') }}
            className="flex items-center gap-2 text-[12px] text-white/30
              hover:text-red-400 transition-colors w-full
              bg-transparent border-0 cursor-pointer">
            <Icon d={ICONS.logout} size={14}/>
            Logout
          </button>
        </div>
      </div>

      {/* ── MAIN ── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Topbar */}
        <div className="px-6 py-3.5 bg-[#13151e] border-b border-white/[0.07]
          flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-[15px] font-bold text-white">
              {NAV.find(n => n.id === active)?.label || 'Admin Dashboard'}
            </h1>
            <p className="text-[11px] text-white/35 mt-0.5">
              System Administration Panel
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-red-400 bg-red-500/10
              px-3 py-1.5 rounded-lg border border-red-500/20 font-semibold">
              🛡 Admin
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">

          {/* ══ OVERVIEW ══ */}
          {active === 'home' && (
            <div className="pg">

              {/* Platform stats */}
              <p className="text-[13px] font-bold text-white mb-3">Platform Overview</p>
              <div className="grid grid-cols-5 gap-3 mb-6">
                <StatCard label="Universities" value={stats?.universities   ?? '—'} color="violet" icon="🏛️" />
                <StatCard label="Colleges"     value={stats?.colleges       ?? '—'} color="blue"   icon="🏫" />
                <StatCard label="Departments"  value={stats?.departments    ?? '—'} color="amber"  icon="📚" />
                <StatCard label="Teachers"     value={stats?.total_teachers ?? '—'} color="green"  icon="👨‍🏫" />
                <StatCard label="Students"     value={stats?.total_students ?? '—'} color="violet" icon="👨‍🎓" />
              </div>

              {/* <p className="text-[13px] font-bold text-white mb-3">Test Statistics</p>
              <div className="grid grid-cols-4 gap-3 mb-6">
                <StatCard label="Total Tests"    value={stats?.total_tests        ?? '—'} color="amber"  icon="📋" />
                <StatCard label="Published"      value={stats?.published_tests    ?? '—'} color="green"  icon="🟢" />
                <StatCard label="Total Attempts" value={stats?.total_attempts     ?? '—'} color="blue"   icon="✍️" />
                <StatCard label="Submitted"      value={stats?.submitted_attempts ?? '—'} color="violet" icon="✅" />
              </div> */}

              {/* Quick actions */}
              {/* <p className="text-[13px] font-bold text-white mb-3">Quick Actions</p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label:'Manage Academic Structure', desc:'Add/remove universities, colleges, departments', icon:'🏛️', action:() => setActive('academic') },
                  { label:'Manage Users',              desc:'View, activate/deactivate, delete users',        icon:'👥', action:() => setActive('users')    },
                  { label:'Refresh Stats',             desc:'Reload platform statistics',                     icon:'🔄', action:() => getAdminStats().then(r => setStats(r.data)) },
                ].map(a => (
                  <button key={a.label} onClick={a.action}
                    className="bg-[#13151e] border border-white/[0.07] rounded-xl
                      p-5 text-left hover:border-red-500/30 hover:bg-red-500/5
                      transition-all cursor-pointer group">
                    <div className="text-3xl mb-3">{a.icon}</div>
                    <p className="text-[13px] font-bold text-white mb-1
                      group-hover:text-red-300 transition-colors">
                      {a.label}
                    </p>
                    <p className="text-[11px] text-white/35 leading-relaxed">{a.desc}</p>
                  </button>
                ))}
              </div> */}
            </div>
          )}

          {/* ══ ACADEMIC ══ */}
          {active === 'academic' && (
            <div className="pg">
              <p className="text-[13px] font-bold text-white mb-1">Academic Structure</p>
              <p className="text-[11px] text-white/35 mb-5">
                Manage universities → colleges → departments hierarchy
              </p>

              <div className="grid grid-cols-3 gap-4">

                {/* ── UNIVERSITIES ── */}
                <div className="bg-[#13151e] border border-white/[0.07] rounded-xl overflow-hidden">
                  <div className="px-4 py-3 bg-[#1a1d28] border-b border-white/6
                    flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-base">🏛️</span>
                      <p className="text-[12px] font-bold text-white">Universities</p>
                      <span className="text-[10px] bg-white/10 text-white/40
                        px-1.5 py-0.5 rounded-full font-bold">
                        {universities.length}
                      </span>
                    </div>
                  </div>

                  {/* Add form */}
                  <div className="p-3 border-b border-white/6">
                    <div className="flex gap-2">
                      <input className={`${ic} flex-1`}
                        placeholder="University name..."
                        value={newUni}
                        onChange={e => setNewUni(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAddUniversity()}/>
                      <button onClick={handleAddUniversity}
                        disabled={!newUni.trim()}
                        className="w-8 h-8 bg-red-500/20 border border-red-500/30
                          text-red-400 rounded-lg flex items-center justify-center
                          cursor-pointer hover:bg-red-500/30 transition-colors
                          disabled:opacity-40 disabled:cursor-not-allowed shrink-0">
                        <Icon d={ICONS.plus} size={13}/>
                      </button>
                    </div>
                  </div>

                  {/* List */}
                  <div className="max-h-100 overflow-y-auto">
                    {universities.length === 0 ? (
                      <p className="text-center text-white/25 text-[11px] py-8">
                        No universities yet
                      </p>
                    ) : universities.map(u => (
                      <div key={u.id}
                        onClick={() => { loadColleges(u.id); setNewCol(p => ({...p, university_id: u.id})) }}
                        className={`flex items-center justify-between px-4 py-3
                          border-b border-white/5 last:border-0 cursor-pointer
                          transition-colors group
                          ${selUni == u.id
                            ? 'bg-red-500/10 border-l-2 border-l-red-500'
                            : 'hover:bg-white/3'}`}>
                        <div className="flex-1 min-w-0">
                          <p className={`text-[12px] font-semibold truncate
                            ${selUni == u.id ? 'text-red-300' : 'text-white'}`}>
                            {u.name}
                          </p>
                          <p className="text-[10px] text-white/30">
                            {u.college_count} college{u.college_count !== 1 ? 's' : ''}
                          </p>
                        </div>
                        <button
                          onClick={e => { e.stopPropagation(); handleDeleteUni(u.id, u.name) }}
                          className="w-6 h-6 rounded-md bg-red-500/10 text-red-400
                            flex items-center justify-center border-0 cursor-pointer
                            hover:bg-red-500/25 transition-colors opacity-0
                            group-hover:opacity-100 shrink-0">
                          <Icon d={ICONS.trash} size={10}/>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ── COLLEGES ── */}
                <div className="bg-[#13151e] border border-white/[0.07] rounded-xl overflow-hidden">
                  <div className="px-4 py-3 bg-[#1a1d28] border-b border-white/6
                    flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-base">🏫</span>
                      <p className="text-[12px] font-bold text-white">Colleges</p>
                      <span className="text-[10px] bg-white/10 text-white/40
                        px-1.5 py-0.5 rounded-full font-bold">
                        {colleges.length}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 border-b border-white/6">
                    <div className="flex gap-2 mb-2">
                      <select className={ic} value={newCol.university_id}
                        onChange={e => {
                          setNewCol(p => ({...p, university_id: e.target.value}))
                          loadColleges(e.target.value)
                        }}>
                        <option value="">Select University</option>
                        {universities.map(u => (
                          <option key={u.id} value={u.id}>{u.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <input className={`${ic} flex-1`}
                        placeholder="College name..."
                        value={newCol.name}
                        onChange={e => setNewCol(p => ({...p, name: e.target.value}))}
                        onKeyDown={e => e.key === 'Enter' && handleAddCollege()}/>
                      <button onClick={handleAddCollege}
                        disabled={!newCol.name.trim() || !newCol.university_id}
                        className="w-8 h-8 bg-red-500/20 border border-red-500/30
                          text-red-400 rounded-lg flex items-center justify-center
                          cursor-pointer hover:bg-red-500/30 transition-colors
                          disabled:opacity-40 disabled:cursor-not-allowed shrink-0">
                        <Icon d={ICONS.plus} size={13}/>
                      </button>
                    </div>
                  </div>

                  <div className="max-h-100 overflow-y-auto">
                    {!selUni ? (
                      <p className="text-center text-white/25 text-[11px] py-8">
                        Select a university first
                      </p>
                    ) : colleges.length === 0 ? (
                      <p className="text-center text-white/25 text-[11px] py-8">
                        No colleges yet
                      </p>
                    ) : colleges.map(c => (
                      <div key={c.id}
                        onClick={() => { loadDepartments(c.id); setNewDept(p => ({...p, college_id: c.id})) }}
                        className={`flex items-center justify-between px-4 py-3
                          border-b border-white/5 last:border-0 cursor-pointer
                          transition-colors group
                          ${selCol == c.id
                            ? 'bg-red-500/10 border-l-2 border-l-red-500'
                            : 'hover:bg-white/3'}`}>
                        <div className="flex-1 min-w-0">
                          <p className={`text-[12px] font-semibold truncate
                            ${selCol == c.id ? 'text-red-300' : 'text-white'}`}>
                            {c.name}
                          </p>
                          <p className="text-[10px] text-white/30">
                            {c.dept_count} dept{c.dept_count !== 1 ? 's' : ''}
                          </p>
                        </div>
                        <button
                          onClick={e => { e.stopPropagation(); handleDeleteCollege(c.id, c.name) }}
                          className="w-6 h-6 rounded-md bg-red-500/10 text-red-400
                            flex items-center justify-center border-0 cursor-pointer
                            hover:bg-red-500/25 transition-colors opacity-0
                            group-hover:opacity-100 shrink-0">
                          <Icon d={ICONS.trash} size={10}/>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ── DEPARTMENTS ── */}
                <div className="bg-[#13151e] border border-white/[0.07] rounded-xl overflow-hidden">
                  <div className="px-4 py-3 bg-[#1a1d28] border-b border-white/6
                    flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-base">📚</span>
                      <p className="text-[12px] font-bold text-white">Departments</p>
                      <span className="text-[10px] bg-white/10 text-white/40
                        px-1.5 py-0.5 rounded-full font-bold">
                        {departments.length}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 border-b border-white/6">
                    <div className="flex gap-2 mb-2">
                      <select className={ic} value={newDept.college_id}
                        onChange={e => {
                          setNewDept(p => ({...p, college_id: e.target.value}))
                          loadDepartments(e.target.value)
                        }}>
                        <option value="">Select College</option>
                        {colleges.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <input className={`${ic} flex-1`}
                        placeholder="Department name..."
                        value={newDept.name}
                        onChange={e => setNewDept(p => ({...p, name: e.target.value}))}
                        onKeyDown={e => e.key === 'Enter' && handleAddDept()}/>
                      <button onClick={handleAddDept}
                        disabled={!newDept.name.trim() || !newDept.college_id}
                        className="w-8 h-8 bg-red-500/20 border border-red-500/30
                          text-red-400 rounded-lg flex items-center justify-center
                          cursor-pointer hover:bg-red-500/30 transition-colors
                          disabled:opacity-40 disabled:cursor-not-allowed shrink-0">
                        <Icon d={ICONS.plus} size={13}/>
                      </button>
                    </div>
                  </div>

                  <div className="max-h-100 overflow-y-auto">
                    {!selCol ? (
                      <p className="text-center text-white/25 text-[11px] py-8">
                        Select a college first
                      </p>
                    ) : departments.length === 0 ? (
                      <p className="text-center text-white/25 text-[11px] py-8">
                        No departments yet
                      </p>
                    ) : departments.map(d => (
                      <div key={d.id}
                        className="flex items-center justify-between px-4 py-3
                          border-b border-white/5 last:border-0
                          hover:bg-white/3 transition-colors group">
                        <div className="flex-1 min-w-0">
                          <p className="text-[12px] font-semibold text-white truncate">
                            {d.name}
                          </p>
                          <p className="text-[10px] text-white/30">{d.college}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteDept(d.id, d.name)}
                          className="w-6 h-6 rounded-md bg-red-500/10 text-red-400
                            flex items-center justify-center border-0 cursor-pointer
                            hover:bg-red-500/25 transition-colors opacity-0
                            group-hover:opacity-100 shrink-0">
                          <Icon d={ICONS.trash} size={10}/>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ══ USERS ══ */}
          {active === 'users' && (
            <div className="pg">
              <p className="text-[13px] font-bold text-white mb-1">User Management</p>
              <p className="text-[11px] text-white/35 mb-4">
                View, activate/deactivate and delete users
              </p>

              {/* Filters */}
              <div className="flex gap-3 mb-4 flex-wrap">
                <div className="flex items-center gap-2 bg-[#13151e] border border-white/[0.07]
                  rounded-lg px-3 py-2 flex-1 max-w-xs">
                  <Icon d={ICONS.search} size={13}/>
                  <input
                    className="bg-transparent text-white text-[12px] outline-none
                      placeholder-white/25 flex-1 border-0"
                    placeholder="Search by name, email, username..."
                    value={userSearch}
                    onChange={e => setUserSearch(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && loadUsers()}
                  />
                </div>
                <div className="flex gap-2">
                  {['','teacher','student','admin'].map(r => (
                    <button key={r}
                      onClick={() => setUserRole(r)}
                      className={`px-4 py-2 rounded-lg text-[11px] font-semibold
                        transition-all cursor-pointer border
                        ${userRole === r
                          ? 'bg-red-500/20 text-red-400 border-red-500/30'
                          : 'bg-white/5 text-white/40 border-white/10 hover:border-white/20'}`}>
                      {r === '' ? 'All' : r.charAt(0).toUpperCase() + r.slice(1)}
                    </button>
                  ))}
                </div>
                <button onClick={loadUsers}
                  className="px-4 py-2 bg-red-500/20 border border-red-500/30
                    text-red-400 text-[11px] font-bold rounded-lg cursor-pointer
                    hover:bg-red-500/30 transition-colors">
                  Search
                </button>
              </div>

              {/* User table */}
              {userLoading ? (
                <div className="text-center py-12 text-white/30 text-[12px]">
                  Loading users...
                </div>
              ) : users.length === 0 ? (
                <div className="bg-[#13151e] border border-white/[0.07]
                  rounded-xl p-12 text-center text-white/30 text-[12px]">
                  No users found
                </div>
              ) : (
                <div className="bg-[#13151e] border border-white/[0.07] rounded-xl overflow-hidden">
                  {/* Header */}
                  <div className="grid px-5 py-2.5 bg-[#1a1d28] border-b border-white/6"
                    style={{ gridTemplateColumns:'2fr 1.5fr 1fr 1.5fr 1fr 1fr' }}>
                    {['Name','Email','Role','Department','Status','Actions'].map(h => (
                      <span key={h} className="text-[9px] font-bold uppercase
                        tracking-wider text-white/30">{h}</span>
                    ))}
                  </div>

                  {/* Rows */}
                  <div className="max-h-[calc(100vh-360px)] overflow-y-auto">
                    {users.map((u, idx) => (
                      <div key={u.id}
                        className="grid px-5 py-3 border-b border-white/5
                          last:border-0 items-center hover:bg-white/2
                          transition-colors"
                        style={{ gridTemplateColumns:'2fr 1.5fr 1fr 1.5fr 1fr 1fr',
                          animationDelay:`${idx*0.02}s` }}>

                        {/* Name */}
                        <div className="flex items-center gap-2.5">
                          <div className={`w-7 h-7 rounded-full flex items-center
                            justify-center text-[10px] font-bold shrink-0
                            ${u.role==='teacher' ? 'bg-violet-500/20 text-violet-400' :
                              u.role==='student' ? 'bg-blue-500/20    text-blue-400'  :
                                                   'bg-red-500/20     text-red-400'}`}>
                            {u.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() || u.username[0].toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[12px] font-semibold text-white truncate">
                              {u.name || u.username}
                            </p>
                            <p className="text-[10px] text-white/30 truncate">@{u.username}</p>
                          </div>
                        </div>

                        {/* Email */}
                        <p className="text-[11px] text-white/40 truncate">{u.email}</p>

                        {/* Role */}
                        <span className={`text-[10px] font-bold px-2 py-0.5
                          rounded-full w-fit capitalize
                          ${u.role==='teacher' ? 'bg-violet-500/15 text-violet-400' :
                            u.role==='student' ? 'bg-blue-500/15    text-blue-400'  :
                                                 'bg-red-500/15     text-red-400'}`}>
                          {u.role}
                        </span>

                        {/* Department */}
                        <div className="min-w-0">
                          <p className="text-[11px] text-white/50 truncate">{u.department}</p>
                          <p className="text-[10px] text-white/25 truncate">{u.college}</p>
                        </div>

                        {/* Status */}
                        <span className={`text-[10px] font-bold px-2 py-0.5
                          rounded-full w-fit
                          ${u.is_active
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-red-500/15     text-red-400'}`}>
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>

                        {/* Actions */}
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleToggleUser(u.id, u.is_active)}
                            title={u.is_active ? 'Deactivate' : 'Activate'}
                            className={`w-7 h-7 rounded-lg flex items-center
                              justify-center border-0 cursor-pointer
                              transition-colors shrink-0
                              ${u.is_active
                                ? 'bg-amber-500/15 text-amber-400 hover:bg-amber-500/25'
                                : 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25'}`}>
                            <Icon d={u.is_active ? ICONS.x : ICONS.check} size={11}/>
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u.id, u.name || u.username)}
                            title="Delete user"
                            className="w-7 h-7 rounded-lg bg-red-500/10 text-red-400
                              flex items-center justify-center border-0 cursor-pointer
                              hover:bg-red-500/25 transition-colors shrink-0">
                            <Icon d={ICONS.trash} size={11}/>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* ── CONFIRM DIALOG ── */}
      {confirm && (
        <ConfirmDialog
          message={confirm.message}
          onConfirm={confirm.onConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}

      {/* ── TOAST ── */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 toast">
          <div className="bg-[#13151e] border border-white/[0.07] rounded-xl
            px-5 py-3 text-[13px] font-semibold text-white shadow-2xl
            flex items-center gap-2">
            <span className="text-emerald-400">✓</span>
            {toast}
          </div>
        </div>
      )}

    </div>
  )
}