// import { useState, useEffect } from 'react'
// import { useNavigate, useLocation } from 'react-router-dom'
// import { useAuth } from '../../context/AuthContext'
// import ProfileDropdown from '../../components/ProfileDropdown'
// import {
//   getTestsByStatus,
//   deleteTest,
//   getNotices,
//   postNotice,
//   deleteNotice,
//   getStudentByRoll,
// } from '../../api/exams'

// // ── Icons ─────────────────────────────────────────────────────────────────────
// const Icon = ({ d, size = 15, className = '' }) => (
//   <svg width={size} height={size} fill="none" viewBox="0 0 24 24"
//     stroke="currentColor" strokeWidth={2} className={className}>
//     <path strokeLinecap="round" strokeLinejoin="round" d={d}/>
//   </svg>
// )

// const ICONS = {
//   home:    "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
//   test:    "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
//   monitor: "M15 10l4.553-2.069A1 1 0 0121 8.868V15.13a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z",
//   results: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
//   notice:  "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9",
//   trash:   "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16",
//   edit:    "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
//   search:  "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
//   logout:  "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1",
//   plus:    "M12 4v16m8-8H4",
//   refresh: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
// }

// // ── Stat Card ─────────────────────────────────────────────────────────────────
// function StatCard({ label, value, color, sub, onClick }) {
//   const colors = {
//     purple: 'text-violet-400',
//     green:  'text-emerald-400',
//     amber:  'text-amber-400',
//     blue:   'text-blue-400',
//     red:    'text-red-400',
//     gray:   'text-gray-400',
//   }
//   return (
//     <div
//       onClick={onClick}
//       className={`bg-[#13151e] border border-white/[0.07] rounded-xl p-4
//         transition-all
//         ${onClick ? 'cursor-pointer hover:border-white/20 hover:-translate-y-0.5' : ''}`}>
//       <p className="text-[10px] text-white/35 uppercase tracking-wider mb-1.5">{label}</p>
//       <p className={`text-2xl font-extrabold leading-none ${colors[color]}`}>{value}</p>
//       {sub && <p className="text-[10px] text-white/25 mt-1">{sub}</p>}
//     </div>
//   )
// }

// // ── Test Status Card ──────────────────────────────────────────────────────────
// function TestStatusCard({ test, onDelete, onEdit }) {
//   const CFG = {
//     draft:     { bar:'bg-amber-500',   badge:'bg-amber-500/15 text-amber-400',     label:'Draft'     },
//     scheduled: { bar:'bg-blue-500',    badge:'bg-blue-500/15  text-blue-400',      label:'Scheduled' },
//     published: { bar:'bg-emerald-500', badge:'bg-emerald-500/15 text-emerald-400', label:'Live'      },
//     completed: { bar:'bg-gray-600',    badge:'bg-gray-500/15  text-gray-400',      label:'Completed' },
//   }
//   const cfg = CFG[test.status] || CFG.draft
//   const canEdit = test.status === 'draft' || test.status === 'scheduled'

//   const fmt = (dt) => dt
//     ? new Date(dt).toLocaleString('en-IN', {
//         day:'2-digit', month:'short', year:'numeric',
//         hour:'2-digit', minute:'2-digit',
//       })
//     : null

//   return (
//     <div className="bg-[#13151e] border border-white/[0.07] rounded-xl
//       overflow-hidden hover:border-white/15 transition-all group">
//       <div className={`h-[3px] w-full ${cfg.bar}`}/>
//       <div className="p-4">

//         {/* Title + badge */}
//         <div className="flex items-start justify-between gap-2 mb-2.5">
//           <p className="text-[13px] font-bold text-white leading-snug
//             group-hover:text-violet-300 transition-colors line-clamp-2">
//             {test.title}
//           </p>
//           <span className={`text-[9px] font-bold px-2 py-1 rounded-full
//             uppercase flex-shrink-0 ${cfg.badge}`}>
//             {cfg.label}
//           </span>
//         </div>

//         {/* Meta */}
//         <div className="flex gap-3 text-[10px] text-white/35 mb-2 flex-wrap">
//           <span>⏱ {test.duration_minutes}m</span>
//           <span>📝 {test.question_count} Qs</span>
//           <span>Sem {test.semester}</span>
//           <span className="capitalize">{test.difficulty}</span>
//         </div>

//         {test.session && (
//           <p className="text-[10px] text-white/25 mb-2">{test.session}</p>
//         )}

//         {/* Schedule info */}
//         {test.scheduled_at && test.status === 'scheduled' && (
//           <div className="bg-blue-500/10 border border-blue-500/20
//             rounded-lg px-3 py-1.5 mb-2">
//             <p className="text-[10px] text-blue-400">
//               📅 Goes live: {fmt(test.scheduled_at)}
//             </p>
//           </div>
//         )}

//         {/* Expiry */}
//         {test.expires_at && test.status === 'published' && (
//           <div className="bg-red-500/10 border border-red-500/20
//             rounded-lg px-3 py-1.5 mb-2">
//             <p className="text-[10px] text-red-400">
//               ⏰ Closes: {fmt(test.expires_at)}
//             </p>
//           </div>
//         )}

//         {/* Attempt stats */}
//         {(test.status === 'published' || test.status === 'completed') && (
//           <div className="flex gap-3 text-[10px] text-white/35 mb-2">
//             <span>👥 {test.submitted_count}/{test.attempt_count} submitted</span>
//             {test.avg_score != null && (
//               <span>📊 Avg: {test.avg_score}%</span>
//             )}
//           </div>
//         )}

//         {/* Buttons */}
//         <div className="flex items-center gap-2 pt-3 border-t border-white/[0.06]">
//           {canEdit && (
//             <button onClick={onEdit}
//               className="flex-1 flex items-center justify-center gap-1.5
//                 py-1.5 bg-violet-500/15 text-violet-400 text-[11px] font-bold
//                 rounded-lg border border-violet-500/20 hover:bg-violet-500/25
//                 transition-colors cursor-pointer">
//               <Icon d={ICONS.edit} size={11}/>
//               Edit & Publish
//             </button>
//           )}
//           <button onClick={onDelete}
//             className={`flex items-center justify-center gap-1.5
//               py-1.5 bg-red-500/10 text-red-400 text-[11px] font-bold
//               rounded-lg border border-red-500/20 hover:bg-red-500/20
//               transition-colors cursor-pointer
//               ${canEdit ? 'px-3' : 'flex-1'}`}>
//             <Icon d={ICONS.trash} size={11}/>
//             {!canEdit && 'Delete'}
//           </button>
//         </div>
//       </div>
//     </div>
//   )
// }

// const SEMESTER_OPTS = ['1','2','3','4','5','6','7','8']

// // ── Main Dashboard ────────────────────────────────────────────────────────────
// export default function TeacherDashboard() {
//   const { user, logoutUser } = useAuth()
//   const navigate             = useNavigate()
//   const location             = useLocation()

//   const [active,        setActive]        = useState('home')
//   const [homeTab,       setHomeTab]       = useState('published')
//   const [testsByStatus, setTestsByStatus] = useState({ draft:[], scheduled:[], published:[], completed:[] })
//   const [homeLoading,   setHomeLoading]   = useState(true)
//   const [successMsg,    setSuccessMsg]    = useState('')

//   // Results
//   const [rollInput,      setRollInput]      = useState('')
//   const [studentResult,  setStudentResult]  = useState(null)
//   const [resultLoading,  setResultLoading]  = useState(false)
//   const [resultError,    setResultError]    = useState('')

//   // Notices
//   const [notices,        setNotices]        = useState([])
//   const [notice,         setNotice]         = useState({ title:'', body:'', date:'', semester:'', session:'' })
//   const [noticeLoading,  setNoticeLoading]  = useState(false)

//   const tp = user?.teacher_profile
//   const profilePicUrl = user?.profile_picture
//     ? (user.profile_picture.startsWith('http')
//         ? user.profile_picture
//         : `http://localhost:8000${user.profile_picture}`)
//     : null
//   const initials = `${user?.first_name?.[0]||''}${user?.last_name?.[0]||''}`.toUpperCase()

//   // Success message from navigation
//   useEffect(() => {
//     if (location.state?.success) {
//       setSuccessMsg(location.state.success)
//       setTimeout(() => setSuccessMsg(''), 5000)
//       window.history.replaceState({}, '')
//     }
//   }, [])

//   // Load tests
//   const loadTests = () => {
//     setHomeLoading(true)
//     getTestsByStatus()
//       .then(res => setTestsByStatus(res.data))
//       .catch(() => {})
//       .finally(() => setHomeLoading(false))
//   }

//   useEffect(() => {
//     if (active === 'home') loadTests()
//   }, [active])

//   // Load notices
//   useEffect(() => {
//     if (active !== 'notice') return
//     getNotices()
//       .then(res => setNotices(res.data.notices || []))
//       .catch(() => {})
//   }, [active])

//   // Delete test
//   const handleDeleteTest = async (id) => {
//     if (!window.confirm('Delete this test? This cannot be undone.')) return
//     try {
//       await deleteTest(id)
//       loadTests()
//     } catch { alert('Failed to delete test.') }
//   }

//   // Post notice
//   const handlePostNotice = async () => {
//     if (!notice.title.trim() || !notice.body.trim()) return
//     setNoticeLoading(true)
//     try {
//       await postNotice(notice)
//       const res = await getNotices()
//       setNotices(res.data.notices || [])
//       setNotice({ title:'', body:'', date:'', semester:'', session:'' })
//     } catch {}
//     finally { setNoticeLoading(false) }
//   }

//   // Delete notice
//   const handleDeleteNotice = async (id) => {
//     try {
//       await deleteNotice(id)
//       setNotices(prev => prev.filter(n => n.id !== id))
//     } catch {}
//   }

//   // Search student
//   const handleSearchStudent = async () => {
//     if (!rollInput.trim()) return
//     setResultLoading(true); setResultError(''); setStudentResult(null)
//     try {
//       const res = await getStudentByRoll(rollInput.trim())
//       setStudentResult(res.data)
//     } catch (err) {
//       setResultError(err.response?.data?.error || 'Student not found.')
//     } finally { setResultLoading(false) }
//   }

//   const ic = `w-full bg-[#1a1d28] border border-white/[0.07] rounded-lg px-3 py-2
//     text-white text-[12px] placeholder-white/25 outline-none
//     focus:border-violet-500/50 transition-colors`

//   const NAV = [
//     { id:'home',    label:'Home',        icon:ICONS.home    },
//     { id:'create',  label:'Create Test', icon:ICONS.test    },
//     { id:'monitor', label:'Monitoring',  icon:ICONS.monitor },
//     { id:'results', label:'Results',     icon:ICONS.results },
//     { id:'notice',  label:'Notices',     icon:ICONS.notice  },
//   ]

//   const HOME_TABS = [
//     { id:'published', label:'🟢 Live',      count: testsByStatus.published?.length || 0 },
//     { id:'scheduled', label:'📅 Scheduled', count: testsByStatus.scheduled?.length || 0 },
//     { id:'draft',     label:'📝 Draft',     count: testsByStatus.draft?.length     || 0 },
//     { id:'completed', label:'✅ Completed', count: testsByStatus.completed?.length  || 0 },
//   ]

//   return (
//     <div className="flex h-screen bg-[#0c0e14] overflow-hidden"
//       style={{ fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
//         * { box-sizing: border-box; }
//         ::-webkit-scrollbar { width: 4px; }
//         ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 99px; }
//         @keyframes fadeSlide {
//           from { opacity:0; transform:translateY(6px); }
//           to   { opacity:1; transform:translateY(0); }
//         }
//         .pg { animation: fadeSlide .2s ease both; }
//         @keyframes livePulse {
//           0%,100% { opacity:1; transform:scale(1); }
//           50%     { opacity:.4; transform:scale(1.4); }
//         }
//         .live-dot { animation: livePulse 2s infinite; }
//       `}</style>

//       {/* ══════════════════════════════════════
//           SIDEBAR
//       ══════════════════════════════════════ */}
//       <div className="w-[210px] bg-[#13151e] border-r border-white/[0.07]
//         flex flex-col flex-shrink-0">

//         {/* Logo */}
//         <div className="px-4 py-4 border-b border-white/[0.07]">
//           <div className="flex items-center gap-2.5">
//             <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center
//               justify-center flex-shrink-0">
//               <svg width="14" height="14" fill="none" viewBox="0 0 24 24"
//                 stroke="white" strokeWidth="2.2">
//                 <path strokeLinecap="round" strokeLinejoin="round"
//                   d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
//               </svg>
//             </div>
//             <div>
//               <p className="text-[13px] font-bold text-white leading-none">AI-CBT</p>
//               <p className="text-[10px] text-white/35 mt-0.5">Teacher Portal</p>
//             </div>
//           </div>
//         </div>

//         {/* Teacher profile mini */}
//         <div className="px-4 py-3 border-b border-white/[0.07] flex items-center gap-2.5">
//           <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0
//             bg-gradient-to-br from-violet-500 to-amber-400
//             flex items-center justify-center text-white font-bold text-sm">
//             {profilePicUrl
//               ? <img src={profilePicUrl} alt="av" className="w-full h-full object-cover"/>
//               : initials}
//           </div>
//           <div className="min-w-0">
//             <p className="text-[12px] font-semibold text-white truncate leading-tight">
//               {user?.first_name} {user?.last_name}
//             </p>
//             <p className="text-[10px] text-white/35 truncate mt-0.5">
//               {tp?.teacher_role || 'Teacher'}
//             </p>
//           </div>
//         </div>

//         {/* Navigation */}
//         <nav className="flex-1 px-2.5 py-3 flex flex-col gap-0.5 overflow-y-auto">
//           {NAV.map(n => (
//             <button key={n.id} onClick={() => setActive(n.id)}
//               className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg w-full
//                 text-left text-[12.5px] font-medium transition-all border-0
//                 relative cursor-pointer
//                 ${active === n.id
//                   ? 'bg-violet-500/15 text-violet-400'
//                   : 'text-white/40 hover:bg-white/5 hover:text-white/70 bg-transparent'}`}>
//               {active === n.id && (
//                 <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px]
//                   h-[55%] bg-violet-500 rounded-r-full"/>
//               )}
//               <Icon d={n.icon} size={15} className="flex-shrink-0"/>
//               {n.label}
//               {/* Live dot on monitoring */}
//               {n.id === 'monitor' && (testsByStatus.published?.length || 0) > 0 && (
//                 <span className="ml-auto flex items-center gap-1">
//                   <span className="live-dot w-1.5 h-1.5 bg-emerald-400 rounded-full"/>
//                   <span className="text-[9px] text-emerald-400 font-bold">
//                     {testsByStatus.published.length}
//                   </span>
//                 </span>
//               )}
//             </button>
//           ))}
//         </nav>

//         {/* Logout */}
//         <div className="px-4 py-3 border-t border-white/[0.07]">
//           <button
//             onClick={() => { logoutUser(); navigate('/login') }}
//             className="flex items-center gap-2 text-[12px] text-white/30
//               hover:text-red-400 transition-colors w-full bg-transparent border-0
//               cursor-pointer">
//             <Icon d={ICONS.logout} size={14}/>
//             Logout
//           </button>
//         </div>
//       </div>

//       {/* ══════════════════════════════════════
//           MAIN CONTENT
//       ══════════════════════════════════════ */}
//       <div className="flex-1 flex flex-col overflow-hidden">

//         {/* Topbar */}
//         <div className="px-6 py-3.5 bg-[#13151e] border-b border-white/[0.07]
//           flex items-center justify-between flex-shrink-0">
//           <div>
//             <h1 className="text-[15px] font-bold text-white">
//               {NAV.find(n => n.id === active)?.label}
//             </h1>
//             <p className="text-[11px] text-white/35 mt-0.5">
//               {tp?.department} · {tp?.university}
//             </p>
//           </div>
//           <ProfileDropdown />
//         </div>

//         {/* Success message */}
//         {successMsg && (
//           <div className="mx-5 mt-4 bg-emerald-500/15 border border-emerald-500/30
//             rounded-xl px-4 py-3 flex items-center gap-3 flex-shrink-0">
//             <span className="text-emerald-400 text-lg">✓</span>
//             <p className="text-emerald-400 text-[13px] font-medium flex-1">{successMsg}</p>
//             <button onClick={() => setSuccessMsg('')}
//               className="text-emerald-400/50 hover:text-emerald-400
//                 bg-transparent border-0 cursor-pointer">✕</button>
//           </div>
//         )}

//         {/* Scrollable content */}
//         <div className="flex-1 overflow-y-auto p-5">

//           {/* ══ HOME ══ */}
//           {active === 'home' && (
//             <div className="pg">

//               {/* Stats */}
//               <div className="grid grid-cols-4 gap-3 mb-5">
//                 <StatCard
//                   label="Draft"
//                   value={testsByStatus.draft?.length || 0}
//                   color="amber"
//                   sub="Not published yet"
//                   onClick={() => setHomeTab('draft')}
//                 />
//                 <StatCard
//                   label="Scheduled"
//                   value={testsByStatus.scheduled?.length || 0}
//                   color="blue"
//                   sub="Auto-publishes soon"
//                   onClick={() => setHomeTab('scheduled')}
//                 />
//                 <StatCard
//                   label="Live Now"
//                   value={testsByStatus.published?.length || 0}
//                   color="green"
//                   sub="Students can attempt"
//                   onClick={() => setHomeTab('published')}
//                 />
//                 <StatCard
//                   label="Completed"
//                   value={testsByStatus.completed?.length || 0}
//                   color="purple"
//                   sub="Test ended"
//                   onClick={() => setHomeTab('completed')}
//                 />
//               </div>

//               {/* Tab selector */}
//               <div className="flex gap-2 mb-4 flex-wrap items-center">
//                 {HOME_TABS.map(tab => (
//                   <button key={tab.id} onClick={() => setHomeTab(tab.id)}
//                     className={`flex items-center gap-2 px-4 py-2 rounded-xl
//                       text-[12px] font-semibold transition-all cursor-pointer border
//                       ${homeTab === tab.id
//                         ? 'bg-violet-600 text-white border-violet-600'
//                         : 'bg-white/5 text-white/40 border-white/10 hover:border-white/20 hover:text-white/60'}`}>
//                     {tab.label}
//                     <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold
//                       ${homeTab === tab.id
//                         ? 'bg-white/20 text-white'
//                         : 'bg-white/10 text-white/30'}`}>
//                       {tab.count}
//                     </span>
//                   </button>
//                 ))}
//                 <button onClick={loadTests}
//                   className="ml-auto flex items-center gap-1.5 px-3 py-2
//                     bg-white/5 border border-white/10 rounded-xl text-white/40
//                     text-[11px] hover:bg-white/10 hover:text-white/60
//                     transition-colors cursor-pointer">
//                   <Icon d={ICONS.refresh} size={12}/>
//                   Refresh
//                 </button>
//               </div>

//               {/* Test cards */}
//               {homeLoading ? (
//                 <div className="grid grid-cols-2 gap-3">
//                   {[1,2,3,4].map(i => (
//                     <div key={i} className="bg-[#13151e] rounded-xl h-40
//                       border border-white/[0.07] animate-pulse"/>
//                   ))}
//                 </div>
//               ) : (testsByStatus[homeTab] || []).length === 0 ? (
//                 <div className="bg-[#13151e] border border-white/[0.07]
//                   rounded-2xl p-12 text-center">
//                   <div className="text-4xl mb-3">
//                     {homeTab==='draft'     ? '📝' :
//                      homeTab==='scheduled' ? '📅' :
//                      homeTab==='published' ? '🟢' : '✅'}
//                   </div>
//                   <p className="text-[13px] font-bold text-white/50 mb-1.5">
//                     No {homeTab} tests
//                   </p>
//                   <p className="text-[11px] text-white/25 max-w-xs mx-auto leading-relaxed">
//                     {homeTab==='draft'
//                       ? 'Create a test and save as draft — it will appear here.'
//                       : homeTab==='scheduled'
//                         ? 'Schedule a test to see it here before it goes live.'
//                         : homeTab==='published'
//                           ? 'Publish a test to make it visible to students.'
//                           : 'Tests move here automatically after they expire.'}
//                   </p>
//                   {homeTab === 'draft' && (
//                     <button onClick={() => setActive('create')}
//                       className="mt-4 text-[12px] text-violet-400 bg-transparent
//                         border-0 cursor-pointer hover:underline">
//                       Create New Test →
//                     </button>
//                   )}
//                 </div>
//               ) : (
//                 <div className="grid grid-cols-2 gap-3">
//                   {(testsByStatus[homeTab] || []).map(t => (
//                     <TestStatusCard
//                       key={t.id}
//                       test={t}
//                       onDelete={() => handleDeleteTest(t.id)}
//                       onEdit={() => navigate(`/teacher/test/edit/${t.id}`)}
//                     />
//                   ))}
//                 </div>
//               )}
//             </div>
//           )}

//           {/* ══ CREATE TEST ══ */}
//           {active === 'create' && (
//             <div className="pg flex flex-col items-center justify-center min-h-[60vh]">
//               <div className="w-20 h-20 rounded-2xl bg-violet-500/20
//                 flex items-center justify-center mx-auto mb-5 text-4xl">
//                 📄
//               </div>
//               <h2 className="text-xl font-bold text-white mb-2">Create a New Test</h2>
//               <p className="text-white/40 text-[13px] mb-6 text-center max-w-sm leading-relaxed">
//                 Upload a PDF or Word document. AI generates MCQ questions automatically.
//                 Review, edit, save as draft or publish directly.
//               </p>
//               <button
//                 onClick={() => navigate('/teacher/test/create')}
//                 className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700
//                   text-white text-[14px] font-bold px-8 py-3.5 rounded-xl
//                   transition-colors cursor-pointer border-0
//                   shadow-lg shadow-violet-500/20">
//                 <Icon d={ICONS.plus} size={16}/>
//                 Start Creating Test
//               </button>

//               <div className="mt-8 grid grid-cols-3 gap-3 max-w-2xl w-full">
//                 {[
//                   { icon:'📄', title:'Upload PDF/Word',   desc:'AI extracts text automatically'    },
//                   { icon:'✨', title:'AI Generates MCQs', desc:'Review and edit all questions'     },
//                   { icon:'🚀', title:'Save Draft or Publish', desc:'Schedule or go live instantly' },
//                 ].map(tip => (
//                   <div key={tip.title}
//                     className="bg-[#13151e] border border-white/[0.07]
//                       rounded-xl p-4 text-center">
//                     <div className="text-2xl mb-2">{tip.icon}</div>
//                     <p className="text-[12px] font-bold text-white mb-1">{tip.title}</p>
//                     <p className="text-[11px] text-white/35">{tip.desc}</p>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}

//           {/* ══ MONITORING ══ */}
//           {active === 'monitor' && (
//             <div className="pg">
//               {(testsByStatus.published?.length || 0) === 0 ? (
//                 <div className="bg-[#13151e] border border-white/[0.07]
//                   rounded-2xl p-14 text-center">
//                   <div className="text-4xl mb-4">📡</div>
//                   <p className="text-[15px] font-bold text-white/60 mb-2">
//                     No Live Tests Right Now
//                   </p>
//                   <p className="text-[12px] text-white/25 max-w-sm mx-auto leading-relaxed">
//                     Real-time monitoring will be available when a test is live.
//                     Publish a test to start monitoring.
//                   </p>
//                   <button onClick={() => setActive('create')}
//                     className="mt-4 text-[12px] text-violet-400 bg-transparent
//                       border-0 cursor-pointer hover:underline">
//                     Create a Test →
//                   </button>
//                 </div>
//               ) : (
//                 <div>
//                   <div className="flex items-center gap-2 mb-4">
//                     <span className="live-dot w-2 h-2 bg-emerald-400 rounded-full"/>
//                     <p className="text-[13px] font-bold text-white">
//                       {testsByStatus.published.length} Live Test
//                       {testsByStatus.published.length > 1 ? 's' : ''}
//                     </p>
//                     <span className="text-[11px] text-white/35">
//                       — Full real-time monitoring coming in Step 5
//                     </span>
//                   </div>
//                   <div className="grid grid-cols-2 gap-3">
//                     {testsByStatus.published.map(t => (
//                       <div key={t.id}
//                         className="bg-[#13151e] border border-emerald-500/20
//                           rounded-xl p-4 relative overflow-hidden">
//                         <div className="absolute top-0 left-0 right-0 h-[3px] bg-emerald-500"/>
//                         <div className="flex items-center justify-between mb-2">
//                           <p className="text-[13px] font-bold text-white">{t.title}</p>
//                           <span className="flex items-center gap-1 text-[9px]
//                             font-bold text-emerald-400">
//                             <span className="live-dot w-1.5 h-1.5 bg-emerald-400 rounded-full"/>
//                             LIVE
//                           </span>
//                         </div>
//                         <div className="flex gap-3 text-[10px] text-white/35 mb-2">
//                           <span>⏱ {t.duration_minutes}m</span>
//                           <span>📝 {t.question_count} Qs</span>
//                           <span>Sem {t.semester}</span>
//                         </div>
//                         <div className="flex gap-3 text-[10px] text-white/35">
//                           <span>👥 {t.submitted_count}/{t.attempt_count} submitted</span>
//                           {t.avg_score != null && (
//                             <span>📊 Avg: {t.avg_score}%</span>
//                           )}
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}
//             </div>
//           )}

//           {/* ══ RESULTS ══ */}
//           {active === 'results' && (
//             <div className="pg">
//               <p className="text-[13px] font-bold text-white mb-1">
//                 Student Performance Search
//               </p>
//               <p className="text-[11px] text-white/35 mb-4">
//                 Enter a student's roll number to view their complete test history
//               </p>

//               {/* Search */}
//               <div className="flex gap-3 mb-5 max-w-lg">
//                 <input
//                   className={`${ic} flex-1`}
//                   placeholder="Enter Roll Number (e.g. MCA2022001)"
//                   value={rollInput}
//                   onChange={e => setRollInput(e.target.value)}
//                   onKeyDown={e => e.key === 'Enter' && handleSearchStudent()}
//                 />
//                 <button
//                   onClick={handleSearchStudent}
//                   disabled={resultLoading || !rollInput.trim()}
//                   className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700
//                     text-white text-[12px] font-bold px-5 py-2 rounded-lg
//                     transition-colors cursor-pointer border-0
//                     disabled:opacity-50 disabled:cursor-not-allowed">
//                   <Icon d={ICONS.search} size={14}/>
//                   {resultLoading ? 'Searching...' : 'Search'}
//                 </button>
//               </div>

//               {resultError && (
//                 <div className="bg-red-500/10 border border-red-500/30
//                   rounded-xl px-4 py-3 mb-4 text-red-400 text-[12px] max-w-lg">
//                   {resultError}
//                 </div>
//               )}

//               {studentResult && (
//                 <div style={{ animation:'fadeSlide .3s ease both' }}>

//                   {/* Student info */}
//                   <div className="bg-[#13151e] border border-white/[0.07]
//                     rounded-xl p-5 mb-4">
//                     <div className="flex items-center gap-4 flex-wrap">
//                       <div className="w-12 h-12 rounded-full bg-gradient-to-br
//                         from-violet-500 to-amber-400 flex items-center justify-center
//                         text-white font-bold text-base flex-shrink-0">
//                         {studentResult.student.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}
//                       </div>
//                       <div className="flex-1 min-w-0">
//                         <p className="text-[14px] font-bold text-white">
//                           {studentResult.student.name}
//                         </p>
//                         <p className="text-[11px] text-white/40 mt-0.5">
//                           {studentResult.student.roll_number} ·{' '}
//                           {studentResult.student.department} · Sem{' '}
//                           {studentResult.student.semester} ·{' '}
//                           {studentResult.student.session}
//                         </p>
//                       </div>
//                       <div className="grid grid-cols-3 gap-3 text-center flex-shrink-0">
//                         {[
//                           { label:'Attempted', value: studentResult.summary.attempted,              color:'text-violet-400' },
//                           { label:'Absent',    value: studentResult.summary.absent,                 color:'text-red-400'    },
//                           { label:'Avg %',     value: `${studentResult.summary.avg_percentage}%`,   color:'text-amber-400'  },
//                         ].map(s => (
//                           <div key={s.label} className="bg-[#1a1d28] rounded-lg px-4 py-2">
//                             <p className={`text-[16px] font-extrabold ${s.color}`}>{s.value}</p>
//                             <p className="text-[9px] text-white/30 uppercase tracking-wide mt-0.5">
//                               {s.label}
//                             </p>
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   </div>

//                   {/* Results table */}
//                   <div className="bg-[#13151e] border border-white/[0.07]
//                     rounded-xl overflow-hidden">
//                     <div className="grid px-4 py-2.5 bg-[#1a1d28]
//                       border-b border-white/[0.06]"
//                       style={{ gridTemplateColumns:'2fr 1fr 1fr 1fr 1fr' }}>
//                       {['Test','Semester','Status','Score','Grade'].map(h => (
//                         <span key={h} className="text-[9px] font-bold uppercase
//                           tracking-wider text-white/30">{h}</span>
//                       ))}
//                     </div>
//                     {studentResult.results.map((r, idx) => (
//                       <div key={idx}
//                         className="grid px-4 py-3 border-b border-white/[0.05]
//                           last:border-0 items-center hover:bg-white/[0.02]
//                           transition-colors"
//                         style={{ gridTemplateColumns:'2fr 1fr 1fr 1fr 1fr' }}>
//                         <div>
//                           <p className="text-[12px] font-semibold text-white">
//                             {r.test_title}
//                           </p>
//                           <p className="text-[10px] text-white/30 mt-0.5">{r.session}</p>
//                         </div>
//                         <p className="text-[11px] text-white/50">Sem {r.semester}</p>
//                         <span className={`text-[10px] font-bold px-2 py-0.5
//                           rounded-full w-fit capitalize
//                           ${r.status==='attempted'
//                             ? 'bg-emerald-500/15 text-emerald-400'
//                             : r.status==='absent'
//                               ? 'bg-red-500/15 text-red-400'
//                               : 'bg-amber-500/15 text-amber-400'}`}>
//                           {r.status}
//                         </span>
//                         <p className="text-[12px] font-bold text-white/70">
//                           {r.percentage != null ? `${r.percentage}%` : '—'}
//                         </p>
//                         <span className={`text-[14px] font-extrabold
//                           ${r.grade === 'F' || r.grade === 'N/A'
//                             ? 'text-red-400'
//                             : r.percentage >= 60 ? 'text-emerald-400' : 'text-amber-400'}`}>
//                           {r.grade}
//                         </span>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}
//             </div>
//           )}

//           {/* ══ NOTICE ══ */}
//           {active === 'notice' && (
//             <div className="pg">

//               {/* Post form */}
//               <div className="bg-[#13151e] border border-white/[0.07]
//                 rounded-xl p-5 mb-5">
//                 <p className="text-[13px] font-bold text-white mb-4">Post New Notice</p>

//                 <div className="grid grid-cols-2 gap-3 mb-3">
//                   <input className={ic} placeholder="Notice title *"
//                     value={notice.title}
//                     onChange={e => setNotice(p => ({...p, title: e.target.value}))}/>
//                   <input className={ic} type="date"
//                     value={notice.date}
//                     onChange={e => setNotice(p => ({...p, date: e.target.value}))}/>
//                 </div>

//                 <div className="grid grid-cols-2 gap-3 mb-3">
//                   <select className={ic} value={notice.semester}
//                     onChange={e => setNotice(p => ({...p, semester: e.target.value}))}>
//                     <option value="">All Semesters</option>
//                     {SEMESTER_OPTS.map(s => (
//                       <option key={s} value={s}>Semester {s}</option>
//                     ))}
//                   </select>
//                   <input className={ic} placeholder="Session (e.g. 2022-2025)"
//                     value={notice.session}
//                     onChange={e => setNotice(p => ({...p, session: e.target.value}))}/>
//                 </div>

//                 <textarea
//                   rows={3}
//                   className={`${ic} resize-none w-full mb-3`}
//                   placeholder="Write notice body — topics, instructions, important dates... *"
//                   value={notice.body}
//                   onChange={e => setNotice(p => ({...p, body: e.target.value}))}
//                 />

//                 <div className="flex items-center justify-between">
//                   <p className="text-[11px] text-white/25">
//                     Sent to {tp?.department} students
//                     {notice.semester ? ` · Sem ${notice.semester}` : ''}
//                     {notice.session ? ` · ${notice.session}` : ''}
//                   </p>
//                   <button
//                     onClick={handlePostNotice}
//                     disabled={noticeLoading || !notice.title.trim() || !notice.body.trim()}
//                     className="bg-violet-600 hover:bg-violet-700 text-white
//                       text-[12px] font-bold px-5 py-2 rounded-lg cursor-pointer
//                       border-0 transition-colors disabled:opacity-50
//                       disabled:cursor-not-allowed">
//                     {noticeLoading ? 'Posting...' : 'Post Notice →'}
//                   </button>
//                 </div>
//               </div>

//               {/* Posted notices */}
//               <p className="text-[13px] font-bold text-white mb-3">
//                 Posted Notices ({notices.length})
//               </p>

//               {notices.length === 0 ? (
//                 <div className="bg-[#13151e] border border-white/[0.07]
//                   rounded-xl p-10 text-center text-white/30 text-[12px]">
//                   No notices posted yet
//                 </div>
//               ) : (
//                 <div className="flex flex-col gap-3">
//                   {notices.map((n, idx) => (
//                     <div key={n.id}
//                       className="bg-[#13151e] border border-white/[0.07]
//                         rounded-xl p-4 flex gap-3 items-start
//                         hover:border-white/15 transition-colors">
//                       <div className="w-9 h-9 rounded-lg bg-violet-500/15
//                         flex items-center justify-center text-lg flex-shrink-0">
//                         📢
//                       </div>
//                       <div className="flex-1 min-w-0">
//                         <p className="text-[12px] font-bold text-white mb-1">
//                           {n.title}
//                         </p>
//                         <p className="text-[11px] text-white/40 leading-relaxed">
//                           {n.body}
//                         </p>
//                         <div className="flex gap-2 mt-2 flex-wrap items-center">
//                           {n.semester && (
//                             <span className="text-[9px] bg-violet-500/15 text-violet-400
//                               px-2 py-0.5 rounded-full font-semibold">
//                               Sem {n.semester}
//                             </span>
//                           )}
//                           {n.date && (
//                             <span className="text-[9px] bg-emerald-500/15 text-emerald-400
//                               px-2 py-0.5 rounded-full font-semibold">
//                               {n.date}
//                             </span>
//                           )}
//                           {n.session && (
//                             <span className="text-[9px] bg-amber-500/15 text-amber-400
//                               px-2 py-0.5 rounded-full font-semibold">
//                               {n.session}
//                             </span>
//                           )}
//                           <span className="text-[9px] text-white/20 ml-auto">
//                             {new Date(n.created_at).toLocaleDateString('en-IN')}
//                           </span>
//                         </div>
//                       </div>
//                       <button
//                         onClick={() => handleDeleteNotice(n.id)}
//                         className="w-7 h-7 rounded-lg bg-red-500/10 text-red-400
//                           flex items-center justify-center border-0 cursor-pointer
//                           hover:bg-red-500/20 transition-colors flex-shrink-0">
//                         <Icon d={ICONS.trash} size={12}/>
//                       </button>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           )}

//         </div>
//       </div>
//     </div>
//   )
// }






import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import ProfileDropdown from '../../components/ProfileDropdown'
import {
  getTestsByStatus,
  deleteTest,
  getNotices,
  postNotice,
  deleteNotice,
  getStudentByRoll,
  getLiveTestsSummary,
} from '../../api/exams'

// ── Icons ─────────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 15, className = '' }) => (
  <svg width={size} height={size} fill="none" viewBox="0 0 24 24"
    stroke="currentColor" strokeWidth={2} className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d}/>
  </svg>
)

const ICONS = {
  home:    "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  test:    "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  monitor: "M15 10l4.553-2.069A1 1 0 0121 8.868V15.13a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z",
  results: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
  notice:  "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9",
  trash:   "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16",
  edit:    "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
  search:  "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
  logout:  "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1",
  plus:    "M12 4v16m8-8H4",
  refresh: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
  eye:     "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, color, sub, onClick }) {
  const colors = {
    purple:'text-violet-400', green:'text-emerald-400',
    amber:'text-amber-400',   blue:'text-blue-400',
    red:'text-red-400',       gray:'text-gray-400',
  }
  return (
    <div onClick={onClick}
      className={`bg-[#13151e] border border-white/[0.07] rounded-xl p-4 transition-all
        ${onClick ? 'cursor-pointer hover:border-white/20 hover:-translate-y-0.5' : ''}`}>
      <p className="text-[10px] text-white/35 uppercase tracking-wider mb-1.5">{label}</p>
      <p className={`text-2xl font-extrabold leading-none ${colors[color]}`}>{value}</p>
      {sub && <p className="text-[10px] text-white/25 mt-1">{sub}</p>}
    </div>
  )
}

// ── Test Status Card ──────────────────────────────────────────────────────────
function TestStatusCard({ test, onDelete, onEdit }) {
  const CFG = {
    draft:     { bar:'bg-amber-500',   badge:'bg-amber-500/15 text-amber-400',     label:'Draft'     },
    scheduled: { bar:'bg-blue-500',    badge:'bg-blue-500/15  text-blue-400',      label:'Scheduled' },
    published: { bar:'bg-emerald-500', badge:'bg-emerald-500/15 text-emerald-400', label:'Live'      },
    completed: { bar:'bg-gray-600',    badge:'bg-gray-500/15  text-gray-400',      label:'Completed' },
  }
  const cfg    = CFG[test.status] || CFG.draft
  const canEdit = test.status === 'draft' || test.status === 'scheduled'

  const fmt = (dt) => dt
    ? new Date(dt).toLocaleString('en-IN', {
        day:'2-digit', month:'short', year:'numeric',
        hour:'2-digit', minute:'2-digit',
      })
    : null

  return (
    <div className="bg-[#13151e] border border-white/[0.07] rounded-xl
      overflow-hidden hover:border-white/15 transition-all group">
      <div className={`h-[3px] w-full ${cfg.bar}`}/>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2.5">
          <p className="text-[13px] font-bold text-white leading-snug
            group-hover:text-violet-300 transition-colors line-clamp-2">
            {test.title}
          </p>
          <span className={`text-[9px] font-bold px-2 py-1 rounded-full
            uppercase flex-shrink-0 ${cfg.badge}`}>
            {cfg.label}
          </span>
        </div>

        <div className="flex gap-3 text-[10px] text-white/35 mb-2 flex-wrap">
          <span>⏱ {test.duration_minutes}m</span>
          <span>📝 {test.question_count} Qs</span>
          <span>Sem {test.semester}</span>
          <span className="capitalize">{test.difficulty}</span>
        </div>

        {test.session && (
          <p className="text-[10px] text-white/25 mb-2">{test.session}</p>
        )}

        {test.scheduled_at && test.status === 'scheduled' && (
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg px-3 py-1.5 mb-2">
            <p className="text-[10px] text-blue-400">📅 Goes live: {fmt(test.scheduled_at)}</p>
          </div>
        )}

        {test.expires_at && test.status === 'published' && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-1.5 mb-2">
            <p className="text-[10px] text-red-400">⏰ Closes: {fmt(test.expires_at)}</p>
          </div>
        )}

        {(test.status === 'published' || test.status === 'completed') && (
          <div className="flex gap-3 text-[10px] text-white/35 mb-2">
            <span>👥 {test.submitted_count}/{test.attempt_count} submitted</span>
            {test.avg_score != null && <span>📊 Avg: {test.avg_score}%</span>}
          </div>
        )}

        <div className="flex items-center gap-2 pt-3 border-t border-white/[0.06]">
          {canEdit && (
            <button onClick={onEdit}
              className="flex-1 flex items-center justify-center gap-1.5
                py-1.5 bg-violet-500/15 text-violet-400 text-[11px] font-bold
                rounded-lg border border-violet-500/20 hover:bg-violet-500/25
                transition-colors cursor-pointer">
              <Icon d={ICONS.edit} size={11}/>
              Edit & Publish
            </button>
          )}
          <button onClick={onDelete}
            className={`flex items-center justify-center gap-1.5
              py-1.5 bg-red-500/10 text-red-400 text-[11px] font-bold
              rounded-lg border border-red-500/20 hover:bg-red-500/20
              transition-colors cursor-pointer
              ${canEdit ? 'px-3' : 'flex-1'}`}>
            <Icon d={ICONS.trash} size={11}/>
            {!canEdit && 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Monitoring Section ────────────────────────────────────────────────────────
function MonitoringSection({ navigate, onCreateTest }) {
  const [liveData, setLiveData] = useState([])
  const [loading,  setLoading]  = useState(true)
  const intervalRef = useRef(null)

  const fetchLive = () => {
    getLiveTestsSummary()
      .then(res => {
        setLiveData(res.data.live_tests || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    fetchLive()
    intervalRef.current = setInterval(fetchLive, 10000)
    return () => clearInterval(intervalRef.current)
  }, [])

  if (loading) return (
    <div className="bg-[#13151e] border border-white/[0.07] rounded-2xl
      p-12 text-center text-white/30 text-[12px]">
      Loading live tests...
    </div>
  )

  if (liveData.length === 0) return (
    <div className="bg-[#13151e] border border-white/[0.07] rounded-2xl p-14 text-center">
      <div className="text-4xl mb-4">📡</div>
      <p className="text-[15px] font-bold text-white/60 mb-2">No Live Tests Right Now</p>
      <p className="text-[12px] text-white/25 max-w-sm mx-auto leading-relaxed mb-4">
        Publish a test to start monitoring students in real-time.
        You'll see who is online, their progress, tab switches and scores.
      </p>
      <button onClick={onCreateTest}
        className="text-[12px] text-violet-400 bg-transparent border-0
          cursor-pointer hover:underline">
        Create a Test →
      </button>
    </div>
  )

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-red-500 rounded-full"
            style={{ animation:'livePulse 2s infinite' }}/>
          <p className="text-[13px] font-bold text-white">
            {liveData.length} Live Test{liveData.length > 1 ? 's' : ''}
          </p>
          <span className="text-[11px] text-white/35 ml-1">
            — Refreshes every 10s
          </span>
        </div>
        <button onClick={fetchLive}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5
            border border-white/10 rounded-lg text-white/40 text-[11px]
            hover:bg-white/10 hover:text-white/60 transition-colors cursor-pointer">
          <Icon d={ICONS.refresh} size={12}/>
          Refresh
        </button>
      </div>

      {/* Live test cards */}
      <div className="grid grid-cols-2 gap-4">
        {liveData.map(t => {
          const progress = t.total_students > 0
            ? Math.round((t.submitted / t.total_students) * 100) : 0

          return (
            <div key={t.id}
              className="bg-[#13151e] border border-emerald-500/20
                rounded-xl overflow-hidden">
              <div className="h-[3px] bg-emerald-500"/>
              <div className="p-5">

                {/* Title */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-bold text-white truncate">{t.title}</p>
                    <p className="text-[11px] text-white/35 mt-0.5">
                      Sem {t.semester} · {t.session} · {t.question_count} Qs
                    </p>
                  </div>
                  <span className="flex items-center gap-1 text-[10px] font-bold
                    text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full
                    border border-emerald-500/20 flex-shrink-0 ml-2">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"
                      style={{ animation:'livePulse 2s infinite' }}/>
                    LIVE
                  </span>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {[
                    { label:'Online',    value: t.online,         color:'text-blue-400'    },
                    { label:'Submitted', value: t.submitted,      color:'text-emerald-400' },
                    { label:'Total',     value: t.total_students, color:'text-white'       },
                  ].map(s => (
                    <div key={s.label} className="bg-white/5 rounded-lg p-2.5 text-center">
                      <p className={`text-[20px] font-extrabold leading-none ${s.color}`}>
                        {s.value}
                      </p>
                      <p className="text-[9px] text-white/30 uppercase mt-1">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Progress bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-[10px] text-white/35 mb-1.5">
                    <span>Submission progress</span>
                    <span className="font-bold text-white/50">{progress}%</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-700"
                      style={{ width:`${progress}%` }}/>
                  </div>
                </div>

                {/* Open monitor button */}
                <button
                  onClick={() => navigate(`/teacher/monitor/${t.id}`)}
                  className="w-full py-2.5 bg-violet-600 hover:bg-violet-700
                    text-white text-[12px] font-bold rounded-lg cursor-pointer
                    border-0 transition-colors flex items-center justify-center gap-2">
                  <Icon d={ICONS.eye} size={13}/>
                  Open Live Monitor
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const SEMESTER_OPTS = ['1','2','3','4','5','6','7','8']

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function TeacherDashboard() {
  const { user, logoutUser } = useAuth()
  const navigate             = useNavigate()
  const location             = useLocation()

  const [active,        setActive]        = useState('home')
  const [homeTab,       setHomeTab]       = useState('published')
  const [testsByStatus, setTestsByStatus] = useState({ draft:[], scheduled:[], published:[], completed:[] })
  const [homeLoading,   setHomeLoading]   = useState(true)
  const [successMsg,    setSuccessMsg]    = useState('')

  // Results
  const [rollInput,     setRollInput]     = useState('')
  const [studentResult, setStudentResult] = useState(null)
  const [resultLoading, setResultLoading] = useState(false)
  const [resultError,   setResultError]   = useState('')

  // Notices
  const [notices,       setNotices]       = useState([])
  const [notice,        setNotice]        = useState({ title:'', body:'', date:'', semester:'', session:'' })
  const [noticeLoading, setNoticeLoading] = useState(false)

  const tp = user?.teacher_profile
  const profilePicUrl = user?.profile_picture
    ? (user.profile_picture.startsWith('http')
        ? user.profile_picture
        : `http://localhost:8000${user.profile_picture}`)
    : null
  const initials = `${user?.first_name?.[0]||''}${user?.last_name?.[0]||''}`.toUpperCase()

  // Success message
  useEffect(() => {
    if (location.state?.success) {
      setSuccessMsg(location.state.success)
      setTimeout(() => setSuccessMsg(''), 5000)
      window.history.replaceState({}, '')
    }
  }, [])

  // Load tests
  const loadTests = () => {
    setHomeLoading(true)
    getTestsByStatus()
      .then(res => setTestsByStatus(res.data))
      .catch(() => {})
      .finally(() => setHomeLoading(false))
  }

  useEffect(() => {
    if (active === 'home') loadTests()
  }, [active])

  // Load notices
  useEffect(() => {
    if (active !== 'notice') return
    getNotices()
      .then(res => setNotices(res.data.notices || []))
      .catch(() => {})
  }, [active])

  const handleDeleteTest = async (id) => {
    if (!window.confirm('Delete this test? This cannot be undone.')) return
    try { await deleteTest(id); loadTests() }
    catch { alert('Failed to delete test.') }
  }

  const handlePostNotice = async () => {
    if (!notice.title.trim() || !notice.body.trim()) return
    setNoticeLoading(true)
    try {
      await postNotice(notice)
      const res = await getNotices()
      setNotices(res.data.notices || [])
      setNotice({ title:'', body:'', date:'', semester:'', session:'' })
    } catch {}
    finally { setNoticeLoading(false) }
  }

  const handleDeleteNotice = async (id) => {
    try {
      await deleteNotice(id)
      setNotices(prev => prev.filter(n => n.id !== id))
    } catch {}
  }

  const handleSearchStudent = async () => {
    if (!rollInput.trim()) return
    setResultLoading(true); setResultError(''); setStudentResult(null)
    try {
      const res = await getStudentByRoll(rollInput.trim())
      setStudentResult(res.data)
    } catch (err) {
      setResultError(err.response?.data?.error || 'Student not found.')
    } finally { setResultLoading(false) }
  }

  const ic = `w-full bg-[#1a1d28] border border-white/[0.07] rounded-lg px-3 py-2
    text-white text-[12px] placeholder-white/25 outline-none
    focus:border-violet-500/50 transition-colors`

  const NAV = [
    { id:'home',    label:'Home',        icon:ICONS.home    },
    { id:'create',  label:'Create Test', icon:ICONS.test    },
    { id:'monitor', label:'Monitoring',  icon:ICONS.monitor },
    { id:'results', label:'Results',     icon:ICONS.results },
    { id:'notice',  label:'Notices',     icon:ICONS.notice  },
  ]

  const HOME_TABS = [
    { id:'published', label:'🟢 Live',      count: testsByStatus.published?.length || 0 },
    { id:'scheduled', label:'📅 Scheduled', count: testsByStatus.scheduled?.length || 0 },
    { id:'draft',     label:'📝 Draft',     count: testsByStatus.draft?.length     || 0 },
    { id:'completed', label:'✅ Completed', count: testsByStatus.completed?.length || 0 },
  ]

  return (
    <div className="flex h-screen bg-[#0c0e14] overflow-hidden"
      style={{ fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 99px; }
        @keyframes fadeSlide {
          from { opacity:0; transform:translateY(6px); }
          to   { opacity:1; transform:translateY(0); }
        }
        .pg { animation: fadeSlide .2s ease both; }
        @keyframes livePulse {
          0%,100% { opacity:1; transform:scale(1); }
          50%     { opacity:.4; transform:scale(1.4); }
        }
        .live-dot { animation: livePulse 2s infinite; }
      `}</style>

      {/* ══ SIDEBAR ══ */}
      <div className="w-[210px] bg-[#13151e] border-r border-white/[0.07]
        flex flex-col flex-shrink-0">

        {/* Logo */}
        <div className="px-4 py-4 border-b border-white/[0.07]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center
              justify-center flex-shrink-0">
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24"
                stroke="white" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <div>
              <p className="text-[13px] font-bold text-white leading-none">AI-CBT</p>
              <p className="text-[10px] text-white/35 mt-0.5">Teacher Portal</p>
            </div>
          </div>
        </div>

        {/* Profile mini */}
        <div className="px-4 py-3 border-b border-white/[0.07] flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0
            bg-gradient-to-br from-violet-500 to-amber-400
            flex items-center justify-center text-white font-bold text-sm">
            {profilePicUrl
              ? <img src={profilePicUrl} alt="av" className="w-full h-full object-cover"/>
              : initials}
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-semibold text-white truncate leading-tight">
              {user?.first_name} {user?.last_name}
            </p>
            <p className="text-[10px] text-white/35 truncate mt-0.5">
              {tp?.teacher_role || 'Teacher'}
            </p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2.5 py-3 flex flex-col gap-0.5 overflow-y-auto">
          {NAV.map(n => (
            <button key={n.id} onClick={() => setActive(n.id)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg w-full
                text-left text-[12.5px] font-medium transition-all border-0
                relative cursor-pointer
                ${active === n.id
                  ? 'bg-violet-500/15 text-violet-400'
                  : 'text-white/40 hover:bg-white/5 hover:text-white/70 bg-transparent'}`}>
              {active === n.id && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2
                  w-[3px] h-[55%] bg-violet-500 rounded-r-full"/>
              )}
              <Icon d={n.icon} size={15} className="flex-shrink-0"/>
              {n.label}
              {/* Live dot on monitor */}
              {n.id === 'monitor' && (testsByStatus.published?.length || 0) > 0 && (
                <span className="ml-auto flex items-center gap-1">
                  <span className="live-dot w-1.5 h-1.5 bg-emerald-400 rounded-full"/>
                  <span className="text-[9px] text-emerald-400 font-bold">
                    {testsByStatus.published.length}
                  </span>
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-4 py-3 border-t border-white/[0.07]">
          <button
            onClick={() => { logoutUser(); navigate('/login') }}
            className="flex items-center gap-2 text-[12px] text-white/30
              hover:text-red-400 transition-colors w-full bg-transparent
              border-0 cursor-pointer">
            <Icon d={ICONS.logout} size={14}/>
            Logout
          </button>
        </div>
      </div>

      {/* ══ MAIN ══ */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Topbar */}
        <div className="px-6 py-3.5 bg-[#13151e] border-b border-white/[0.07]
          flex items-center justify-between flex-shrink-0">
          <div>
            <h1 className="text-[15px] font-bold text-white">
              {NAV.find(n => n.id === active)?.label}
            </h1>
            <p className="text-[11px] text-white/35 mt-0.5">
              {tp?.department} · {tp?.university}
            </p>
          </div>
          <ProfileDropdown />
        </div>

        {/* Success banner */}
        {successMsg && (
          <div className="mx-5 mt-4 bg-emerald-500/15 border border-emerald-500/30
            rounded-xl px-4 py-3 flex items-center gap-3 flex-shrink-0">
            <span className="text-emerald-400 text-lg">✓</span>
            <p className="text-emerald-400 text-[13px] font-medium flex-1">{successMsg}</p>
            <button onClick={() => setSuccessMsg('')}
              className="text-emerald-400/50 hover:text-emerald-400
                bg-transparent border-0 cursor-pointer">✕</button>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">

          {/* ══ HOME ══ */}
          {active === 'home' && (
            <div className="pg">

              {/* Stats */}
              <div className="grid grid-cols-4 gap-3 mb-5">
                <StatCard label="Draft"     value={testsByStatus.draft?.length     || 0} color="amber"  sub="Not published yet"   onClick={() => setHomeTab('draft')}     />
                <StatCard label="Scheduled" value={testsByStatus.scheduled?.length || 0} color="blue"   sub="Auto-publishes soon"  onClick={() => setHomeTab('scheduled')} />
                <StatCard label="Live Now"  value={testsByStatus.published?.length || 0} color="green"  sub="Students can attempt" onClick={() => setHomeTab('published')} />
                <StatCard label="Completed" value={testsByStatus.completed?.length || 0} color="purple" sub="Test ended"           onClick={() => setHomeTab('completed')} />
              </div>

              {/* Tabs */}
              <div className="flex gap-2 mb-4 flex-wrap items-center">
                {HOME_TABS.map(tab => (
                  <button key={tab.id} onClick={() => setHomeTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl
                      text-[12px] font-semibold transition-all cursor-pointer border
                      ${homeTab === tab.id
                        ? 'bg-violet-600 text-white border-violet-600'
                        : 'bg-white/5 text-white/40 border-white/10 hover:border-white/20 hover:text-white/60'}`}>
                    {tab.label}
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold
                      ${homeTab === tab.id ? 'bg-white/20 text-white' : 'bg-white/10 text-white/30'}`}>
                      {tab.count}
                    </span>
                  </button>
                ))}
                <button onClick={loadTests}
                  className="ml-auto flex items-center gap-1.5 px-3 py-2
                    bg-white/5 border border-white/10 rounded-xl text-white/40
                    text-[11px] hover:bg-white/10 hover:text-white/60
                    transition-colors cursor-pointer">
                  <Icon d={ICONS.refresh} size={12}/>
                  Refresh
                </button>
              </div>

              {/* Cards */}
              {homeLoading ? (
                <div className="grid grid-cols-2 gap-3">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="bg-[#13151e] rounded-xl h-40
                      border border-white/[0.07] animate-pulse"/>
                  ))}
                </div>
              ) : (testsByStatus[homeTab] || []).length === 0 ? (
                <div className="bg-[#13151e] border border-white/[0.07]
                  rounded-2xl p-12 text-center">
                  <div className="text-4xl mb-3">
                    {homeTab==='draft' ? '📝' : homeTab==='scheduled' ? '📅' :
                     homeTab==='published' ? '🟢' : '✅'}
                  </div>
                  <p className="text-[13px] font-bold text-white/50 mb-1.5">
                    No {homeTab} tests
                  </p>
                  <p className="text-[11px] text-white/25 max-w-xs mx-auto leading-relaxed">
                    {homeTab==='draft'
                      ? 'Create a test and save as draft — it will appear here.'
                      : homeTab==='scheduled'
                        ? 'Schedule a test to see it here before it goes live.'
                        : homeTab==='published'
                          ? 'Publish a test to make it visible to students.'
                          : 'Tests move here automatically after they expire.'}
                  </p>
                  {homeTab === 'draft' && (
                    <button onClick={() => setActive('create')}
                      className="mt-4 text-[12px] text-violet-400 bg-transparent
                        border-0 cursor-pointer hover:underline">
                      Create New Test →
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {(testsByStatus[homeTab] || []).map(t => (
                    <TestStatusCard
                      key={t.id}
                      test={t}
                      onDelete={() => handleDeleteTest(t.id)}
                      onEdit={() => navigate(`/teacher/test/edit/${t.id}`)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ══ CREATE TEST ══ */}
          {active === 'create' && (
            <div className="pg flex flex-col items-center justify-center min-h-[60vh]">
              <div className="w-20 h-20 rounded-2xl bg-violet-500/20
                flex items-center justify-center mx-auto mb-5 text-4xl">📄</div>
              <h2 className="text-xl font-bold text-white mb-2">Create a New Test</h2>
              <p className="text-white/40 text-[13px] mb-6 text-center max-w-sm leading-relaxed">
                Upload a PDF or Word document. AI generates MCQ questions automatically.
                Review, edit, save as draft or publish directly.
              </p>
              <button onClick={() => navigate('/teacher/test/create')}
                className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700
                  text-white text-[14px] font-bold px-8 py-3.5 rounded-xl
                  transition-colors cursor-pointer border-0 shadow-lg shadow-violet-500/20">
                <Icon d={ICONS.plus} size={16}/>
                Start Creating Test
              </button>
              <div className="mt-8 grid grid-cols-3 gap-3 max-w-2xl w-full">
                {[
                  { icon:'📄', title:'Upload PDF/Word',       desc:'AI extracts text automatically'      },
                  { icon:'✨', title:'AI Generates MCQs',     desc:'Review and edit all questions'       },
                  { icon:'🚀', title:'Save Draft or Publish', desc:'Schedule or go live instantly'       },
                ].map(tip => (
                  <div key={tip.title}
                    className="bg-[#13151e] border border-white/[0.07] rounded-xl p-4 text-center">
                    <div className="text-2xl mb-2">{tip.icon}</div>
                    <p className="text-[12px] font-bold text-white mb-1">{tip.title}</p>
                    <p className="text-[11px] text-white/35">{tip.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ══ MONITORING ══ */}
          {active === 'monitor' && (
            <div className="pg">
              <MonitoringSection
                navigate={navigate}
                onCreateTest={() => setActive('create')}
              />
            </div>
          )}

          {/* ══ RESULTS ══ */}
          {active === 'results' && (
            <div className="pg">
              <p className="text-[13px] font-bold text-white mb-1">
                Student Performance Search
              </p>
              <p className="text-[11px] text-white/35 mb-4">
                Enter a student's roll number to view their complete test history
              </p>

              <div className="flex gap-3 mb-5 max-w-lg">
                <input
                  className={`${ic} flex-1`}
                  placeholder="Enter Roll Number (e.g. MCA2022001)"
                  value={rollInput}
                  onChange={e => setRollInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearchStudent()}
                />
                <button
                  onClick={handleSearchStudent}
                  disabled={resultLoading || !rollInput.trim()}
                  className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700
                    text-white text-[12px] font-bold px-5 py-2 rounded-lg
                    transition-colors cursor-pointer border-0
                    disabled:opacity-50 disabled:cursor-not-allowed">
                  <Icon d={ICONS.search} size={14}/>
                  {resultLoading ? 'Searching...' : 'Search'}
                </button>
              </div>

              {resultError && (
                <div className="bg-red-500/10 border border-red-500/30
                  rounded-xl px-4 py-3 mb-4 text-red-400 text-[12px] max-w-lg">
                  {resultError}
                </div>
              )}

              {studentResult && (
                <div style={{ animation:'fadeSlide .3s ease both' }}>
                  <div className="bg-[#13151e] border border-white/[0.07] rounded-xl p-5 mb-4">
                    <div className="flex items-center gap-4 flex-wrap">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br
                        from-violet-500 to-amber-400 flex items-center justify-center
                        text-white font-bold text-base flex-shrink-0">
                        {studentResult.student.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-bold text-white">{studentResult.student.name}</p>
                        <p className="text-[11px] text-white/40 mt-0.5">
                          {studentResult.student.roll_number} · {studentResult.student.department} ·
                          Sem {studentResult.student.semester} · {studentResult.student.session}
                        </p>
                      </div>
                      <div className="grid grid-cols-3 gap-3 text-center flex-shrink-0">
                        {[
                          { label:'Attempted', value: studentResult.summary.attempted,              color:'text-violet-400' },
                          { label:'Absent',    value: studentResult.summary.absent,                 color:'text-red-400'    },
                          { label:'Avg %',     value: `${studentResult.summary.avg_percentage}%`,   color:'text-amber-400'  },
                        ].map(s => (
                          <div key={s.label} className="bg-[#1a1d28] rounded-lg px-4 py-2">
                            <p className={`text-[16px] font-extrabold ${s.color}`}>{s.value}</p>
                            <p className="text-[9px] text-white/30 uppercase tracking-wide mt-0.5">{s.label}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#13151e] border border-white/[0.07] rounded-xl overflow-hidden">
                    <div className="grid px-4 py-2.5 bg-[#1a1d28] border-b border-white/[0.06]"
                      style={{ gridTemplateColumns:'2fr 1fr 1fr 1fr 1fr' }}>
                      {['Test','Semester','Status','Score','Grade'].map(h => (
                        <span key={h} className="text-[9px] font-bold uppercase tracking-wider text-white/30">{h}</span>
                      ))}
                    </div>
                    {studentResult.results.map((r, idx) => (
                      <div key={idx}
                        className="grid px-4 py-3 border-b border-white/[0.05] last:border-0
                          items-center hover:bg-white/[0.02] transition-colors"
                        style={{ gridTemplateColumns:'2fr 1fr 1fr 1fr 1fr' }}>
                        <div>
                          <p className="text-[12px] font-semibold text-white">{r.test_title}</p>
                          <p className="text-[10px] text-white/30 mt-0.5">{r.session}</p>
                        </div>
                        <p className="text-[11px] text-white/50">Sem {r.semester}</p>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full w-fit capitalize
                          ${r.status==='attempted' ? 'bg-emerald-500/15 text-emerald-400' :
                            r.status==='absent'    ? 'bg-red-500/15    text-red-400'     :
                                                     'bg-amber-500/15  text-amber-400'}`}>
                          {r.status}
                        </span>
                        <p className="text-[12px] font-bold text-white/70">
                          {r.percentage != null ? `${r.percentage}%` : '—'}
                        </p>
                        <span className={`text-[14px] font-extrabold
                          ${r.grade==='F'||r.grade==='N/A' ? 'text-red-400' :
                            r.percentage >= 60 ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {r.grade}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══ NOTICE ══ */}
          {active === 'notice' && (
            <div className="pg">
              <div className="bg-[#13151e] border border-white/[0.07] rounded-xl p-5 mb-5">
                <p className="text-[13px] font-bold text-white mb-4">Post New Notice</p>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <input className={ic} placeholder="Notice title *"
                    value={notice.title}
                    onChange={e => setNotice(p => ({...p, title: e.target.value}))}/>
                  <input className={ic} type="date"
                    value={notice.date}
                    onChange={e => setNotice(p => ({...p, date: e.target.value}))}/>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <select className={ic} value={notice.semester}
                    onChange={e => setNotice(p => ({...p, semester: e.target.value}))}>
                    <option value="">All Semesters</option>
                    {SEMESTER_OPTS.map(s => (
                      <option key={s} value={s}>Semester {s}</option>
                    ))}
                  </select>
                  <input className={ic} placeholder="Session (e.g. 2022-2025)"
                    value={notice.session}
                    onChange={e => setNotice(p => ({...p, session: e.target.value}))}/>
                </div>
                <textarea rows={3} className={`${ic} resize-none w-full mb-3`}
                  placeholder="Write notice body — topics, instructions, important dates... *"
                  value={notice.body}
                  onChange={e => setNotice(p => ({...p, body: e.target.value}))}/>
                <div className="flex items-center justify-between">
                  <p className="text-[11px] text-white/25">
                    Sent to {tp?.department} students
                    {notice.semester ? ` · Sem ${notice.semester}` : ''}
                    {notice.session  ? ` · ${notice.session}`      : ''}
                  </p>
                  <button onClick={handlePostNotice}
                    disabled={noticeLoading || !notice.title.trim() || !notice.body.trim()}
                    className="bg-violet-600 hover:bg-violet-700 text-white text-[12px]
                      font-bold px-5 py-2 rounded-lg cursor-pointer border-0
                      transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    {noticeLoading ? 'Posting...' : 'Post Notice →'}
                  </button>
                </div>
              </div>

              <p className="text-[13px] font-bold text-white mb-3">
                Posted Notices ({notices.length})
              </p>

              {notices.length === 0 ? (
                <div className="bg-[#13151e] border border-white/[0.07] rounded-xl
                  p-10 text-center text-white/30 text-[12px]">
                  No notices posted yet
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {notices.map(n => (
                    <div key={n.id}
                      className="bg-[#13151e] border border-white/[0.07] rounded-xl
                        p-4 flex gap-3 items-start hover:border-white/15 transition-colors">
                      <div className="w-9 h-9 rounded-lg bg-violet-500/15
                        flex items-center justify-center text-lg flex-shrink-0">📢</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-bold text-white mb-1">{n.title}</p>
                        <p className="text-[11px] text-white/40 leading-relaxed">{n.body}</p>
                        <div className="flex gap-2 mt-2 flex-wrap items-center">
                          {n.semester && (
                            <span className="text-[9px] bg-violet-500/15 text-violet-400
                              px-2 py-0.5 rounded-full font-semibold">Sem {n.semester}</span>
                          )}
                          {n.date && (
                            <span className="text-[9px] bg-emerald-500/15 text-emerald-400
                              px-2 py-0.5 rounded-full font-semibold">{n.date}</span>
                          )}
                          {n.session && (
                            <span className="text-[9px] bg-amber-500/15 text-amber-400
                              px-2 py-0.5 rounded-full font-semibold">{n.session}</span>
                          )}
                          <span className="text-[9px] text-white/20 ml-auto">
                            {new Date(n.created_at).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                      </div>
                      <button onClick={() => handleDeleteNotice(n.id)}
                        className="w-7 h-7 rounded-lg bg-red-500/10 text-red-400
                          flex items-center justify-center border-0 cursor-pointer
                          hover:bg-red-500/20 transition-colors flex-shrink-0">
                        <Icon d={ICONS.trash} size={12}/>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}