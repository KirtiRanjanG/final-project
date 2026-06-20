
import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import ProfileDropdown from '../../components/ProfileDropdown'
import { getAvailableTests, getNotices, getStudentHistory } from '../../api/exams'

const DIFF_COLOR = {
  easy:   { bg:'bg-emerald-500/15', text:'text-emerald-400', border:'border-emerald-500/20' },
  medium: { bg:'bg-amber-500/15',   text:'text-amber-400',   border:'border-amber-500/20'   },
  hard:   { bg:'bg-red-500/15',     text:'text-red-400',     border:'border-red-500/20'     },
  mixed:  { bg:'bg-violet-500/15',  text:'text-violet-400',  border:'border-violet-500/20'  },
}

// ── Student Test Card ─────────────────────────────────────────────────────────
function StudentTestCard({ test, tab, idx, navigate }) {
  const diff = DIFF_COLOR[test.difficulty] || DIFF_COLOR.mixed

  const formatDateTime = (dt) => {
    if (!dt) return null
    return new Date(dt).toLocaleString('en-IN', {
      day:'2-digit', month:'short', year:'numeric',
      hour:'2-digit', minute:'2-digit',
    })
  }

  const BAR_COLOR = {
    live:      'bg-red-500',
    scheduled: 'bg-blue-500',
    completed: 'bg-emerald-500',
    not_given: 'bg-gray-600',
  }

  return (
    <div
      className="fade-up bg-[#13151e] border border-white/[0.07] rounded-xl
        overflow-hidden hover:border-violet-500/30 transition-all
        hover:-translate-y-0.5 group"
      style={{ animationDelay:`${idx * 0.05}s` }}>

      <div className={`h-0.75 w-full ${BAR_COLOR[tab] || 'bg-violet-500'}`}/>

      <div className="p-5">

        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-[14px] font-bold text-white leading-snug
            group-hover:text-violet-300 transition-colors line-clamp-2">
            {test.title}
          </h3>
          {/* <span className={`text-[9px] font-bold px-2 py-1 rounded-full
            uppercase tracking-wide shrink-0 border
            ${diff.bg} ${diff.text} ${diff.border}`}>
            {test.difficulty}
          </span> */}
        </div>

        {test.description && (
          <p className="text-[11px] text-white/35 mb-3 line-clamp-2 leading-relaxed">
            {test.description}
          </p>
        )}

        {/* Scheduled info */}
        {tab === 'scheduled' && test.scheduled_at && (
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg
            px-3 py-2 mb-3">
            <p className="text-[11px] text-blue-400 font-semibold">
              📅 Starts: {formatDateTime(test.scheduled_at)}
            </p>
            <p className="text-[10px] text-blue-400/60 mt-0.5">
              Duration: {test.duration_minutes} minutes
            </p>
          </div>
        )}

        {/* Live closing time */}
        {tab === 'live' && test.expires_at && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg
            px-3 py-2 mb-3">
            <p className="text-[11px] text-red-400 font-semibold">
              ⏰ Closes at: {formatDateTime(test.expires_at)}
            </p>
          </div>
        )}

        {/* Meta */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { icon:'⏱', label:'Duration',  value:`${test.duration_minutes}m` },
            { icon:'📝', label:'Questions', value:`${test.question_count}`    },
            { icon:'🎯', label:'Marks',     value:`${test.total_marks}`       },
          ].map(m => (
            <div key={m.label} className="bg-white/5 rounded-lg p-2 text-center">
              <p className="text-[13px] mb-0.5">{m.icon}</p>
              <p className="text-[11px] font-bold text-white">{m.value}</p>
              <p className="text-[9px] text-white/30 uppercase">{m.label}</p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3
          border-t border-white/6">
          <div>
            <p className="text-[10px] text-white/30">By {test.teacher_name}</p>
            <p className="text-[10px] text-white/20 mt-0.5">
              Sem {test.semester} · {test.session}
            </p>
          </div>

          {/* ── ACTION BUTTON — strictly one attempt per test ── */}

          {/* Already submitted — block completely */}
          {test.already_attempted ? (
            <span className="flex items-center gap-1.5 text-[11px] font-bold
              text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg
              border border-emerald-500/20">
              ✓ Completed
            </span>

          ) : tab === 'live' ? (
            /* Live — Start Now button */
            <button
              onClick={() => navigate(`/student/test/${test.id}`)}
              className="flex items-center gap-1.5 bg-red-500 hover:bg-red-600
                text-white text-[12px] font-bold px-4 py-1.5 rounded-lg
                transition-colors cursor-pointer border-0"
              style={{ animation:'pulse 2s infinite' }}>
              🔴 Start Now
            </button>

          ) : tab === 'scheduled' ? (
            /* Scheduled — upcoming badge */
            <span className="text-[11px] font-bold text-blue-400
              bg-blue-500/10 px-3 py-1.5 rounded-lg border border-blue-500/20">
              📅 Upcoming
            </span>

          ) : tab === 'completed' ? (
            /* Completed — view result */
            <button
              onClick={() => navigate(`/student/result/test/${test.id}`)}
              className="flex items-center gap-1.5 text-[11px] font-bold
                text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg
                border border-emerald-500/20 hover:bg-emerald-500/20
                transition-colors cursor-pointer">
              📊 View Result
            </button>

          ) : tab === 'not_given' ? (
            /* Not given — missed badge */
            <span className="text-[11px] font-bold text-gray-400
              bg-gray-500/10 px-3 py-1.5 rounded-lg border border-gray-500/20">
              ❌ Missed
            </span>

          ) : null}
        </div>
      </div>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function StudentDashboard() {
  const { user, logoutUser } = useAuth()
  const navigate             = useNavigate()

  const [active,         setActive]         = useState('home')
  const [homeTab,        setHomeTab]        = useState('live')
  const [testData,       setTestData]       = useState({ live:[], scheduled:[], completed:[], not_given:[] })
  const [notices,        setNotices]        = useState([])
  const [history,        setHistory]        = useState([])
  const [historySummary, setHistorySummary] = useState(null)
  const [loading,        setLoading]        = useState(true)
  const [error,          setError]          = useState('')
  const [showNotices,    setShowNotices]    = useState(false)
  const [unreadCount,    setUnreadCount]    = useState(0)
  const noticeRef = useRef(null)

  const sp = user?.student_profile
  const profilePicUrl = user?.profile_picture
    ? (user.profile_picture.startsWith('http')
        ? user.profile_picture
        : `http://localhost:8000${user.profile_picture}`)
    : null
  const initials = `${user?.first_name?.[0]||''}${user?.last_name?.[0]||''}`.toUpperCase()

  // Load tests
  useEffect(() => {
    if (active !== 'home') return
    setLoading(true)
    getAvailableTests()
      .then(res => {
        setTestData({
          live:      res.data.live      || [],
          scheduled: res.data.scheduled || [],
          completed: res.data.completed || [],
          not_given: res.data.not_given || [],
        })
      })
      .catch(err => setError(err.response?.data?.error || 'Failed to load tests.'))
      .finally(() => setLoading(false))
  }, [active])

  // Load notices
  useEffect(() => {
    getNotices()
      .then(res => {
        const n = res.data.notices || []
        setNotices(n)
        const oneDayAgo = new Date(Date.now() - 24*60*60*1000)
        setUnreadCount(n.filter(x => new Date(x.created_at) > oneDayAgo).length)
      })
      .catch(() => {})
  }, [])

  // Load result history
  useEffect(() => {
    if (active !== 'results') return
    getStudentHistory()
      .then(res => {
        setHistory(res.data.results || [])
        setHistorySummary(res.data.summary || null)
      })
      .catch(() => {})
  }, [active])

  // Close notice dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (noticeRef.current && !noticeRef.current.contains(e.target)) {
        setShowNotices(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const HOME_TABS = [
    { id:'live',      label:'🔴 Live',      count: testData.live.length      },
    { id:'scheduled', label:'📅 Scheduled', count: testData.scheduled.length },
    { id:'completed', label:'✅ Completed', count: testData.completed.length },
    { id:'not_given', label:'❌ Not Given', count: testData.not_given.length },
  ]

  const gradeColor = (pct) =>
    pct >= 60 ? 'text-emerald-400' : pct >= 40 ? 'text-amber-400' : 'text-red-400'

  const BOTTOM_NAV = [
    { id:'home',    label:'Home',    icon:'🏠' },
    { id:'results', label:'Results', icon:'📊' },
    { id:'notices', label:'Notices', icon:'📢' },
  ]

  return (
    <div className="min-h-screen bg-[#0c0e14] flex flex-col"
      style={{ fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 99px; }
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(8px); }
          to   { opacity:1; transform:translateY(0); }
        }
        .fade-up { animation: fadeUp .3s ease both; }
        @keyframes shimmer {
          0%   { background-position: -200% 0; }
          100% { background-position:  200% 0; }
        }
        .shimmer {
          background: linear-gradient(90deg,
            rgba(255,255,255,0.03) 25%,
            rgba(255,255,255,0.07) 50%,
            rgba(255,255,255,0.03) 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }
        @keyframes pulse {
          0%,100% { opacity:1; }
          50%     { opacity:0.7; }
        }
      `}</style>

      {/* ── TOP NAV ── */}
      <div className="bg-[#13151e] border-b border-white/[0.07] px-5 py-3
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
            <p className="text-[13px] font-bold text-white leading-none">ACADEMIA</p>
            <p className="text-[10px] text-white/35 mt-0.5">Student Portal</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">

          {/* Notification Bell */}
          <div className="relative" ref={noticeRef}>
            <button
              onClick={() => setShowNotices(p => !p)}
              className="relative w-8 h-8 bg-[#1a1d28] border border-white/[0.07]
                rounded-lg flex items-center justify-center cursor-pointer
                hover:bg-white/10 transition-colors">
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24"
                stroke="rgba(255,255,255,0.5)" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
              </svg>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500
                  text-white text-[8px] font-bold rounded-full
                  flex items-center justify-center border border-[#13151e]">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Notice dropdown */}
            {showNotices && (
              <div className="absolute right-0 top-11 w-80 bg-[#13151e] border
                border-white/[0.07] rounded-xl shadow-2xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-white/[0.07]
                  flex items-center justify-between">
                  <p className="text-[13px] font-bold text-white">
                    Notices
                    {unreadCount > 0 && (
                      <span className="ml-2 text-[10px] bg-red-500 text-white
                        px-1.5 py-0.5 rounded-full font-bold">
                        {unreadCount} new
                      </span>
                    )}
                  </p>
                  <button onClick={() => setShowNotices(false)}
                    className="text-white/30 hover:text-white/70 bg-transparent
                      border-0 cursor-pointer text-lg leading-none">✕</button>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notices.length === 0 ? (
                    <div className="p-8 text-center text-white/30 text-[12px]">
                      No notices yet
                    </div>
                  ) : notices.map(n => {
                    const isNew = new Date(n.created_at) > new Date(Date.now() - 24*60*60*1000)
                    return (
                      <div key={n.id}
                        className={`px-4 py-3 border-b border-white/5
                          hover:bg-white/3 transition-colors
                          ${isNew ? 'bg-violet-500/5' : ''}`}>
                        <div className="flex items-start gap-2">
                          {isNew && (
                            <span className="w-1.5 h-1.5 bg-violet-400 rounded-full
                              shrink-0 mt-1.5"/>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-[12px] font-bold text-white mb-0.5">
                              {n.title}
                            </p>
                            <p className="text-[11px] text-white/40 leading-relaxed line-clamp-2">
                              {n.body}
                            </p>
                            <div className="flex gap-1.5 mt-1.5 flex-wrap">
                              <span className="text-[9px] text-white/25">
                                {n.teacher_name}
                              </span>
                              {n.semester && (
                                <span className="text-[9px] bg-violet-500/15 text-violet-400
                                  px-1.5 py-0.5 rounded-full font-semibold">
                                  Sem {n.semester}
                                </span>
                              )}
                              {n.date && (
                                <span className="text-[9px] bg-emerald-500/15 text-emerald-400
                                  px-1.5 py-0.5 rounded-full font-semibold">
                                  {n.date}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className="px-4 py-2.5 border-t border-white/[0.07]">
                  <button
                    onClick={() => { setShowNotices(false); setActive('notices') }}
                    className="text-[11px] text-violet-400 bg-transparent border-0
                      cursor-pointer hover:underline w-full text-left">
                    View all notices →
                  </button>
                </div>
              </div>
            )}
          </div>

          <ProfileDropdown />
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div className="flex-1 overflow-y-auto pb-20">

        {/* ══ HOME ══ */}
        {active === 'home' && (
          <div className="max-w-5xl mx-auto px-5 py-6">

            {/* Welcome banner */}
            <div className="fade-up bg-linear-to-r from-violet-600/20 via-violet-500/10
              to-transparent border border-violet-500/20 rounded-2xl p-5 mb-5
              flex items-center gap-4">
              <div className="w-12 h-12 rounded-full overflow-hidden shrink-0
                bg-linear-to-br from-violet-500 to-amber-400
                flex items-center justify-center text-white font-bold text-base">
                {profilePicUrl
                  ? <img src={profilePicUrl} alt="av" className="w-full h-full object-cover"/>
                  : initials}
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-[16px] font-bold text-white leading-tight">
                  Welcome, {user?.first_name}! 👋
                </h1>
                <p className="text-[11px] text-white/40 mt-0.5 truncate">
                  {sp?.roll_number} · {sp?.department} · Sem {sp?.semester} · {sp?.session}
                </p>
              </div>
            </div>

            {/* Profile incomplete warning */}
            {(!sp?.semester || !sp?.session) && (
              <div className="fade-up bg-amber-500/10 border border-amber-500/30
                rounded-xl p-4 mb-5 flex items-start gap-3">
                <span className="text-amber-400 text-lg shrink-0 mt-0.5">⚠️</span>
                <div>
                  <p className="text-[12px] font-bold text-amber-400">Profile Incomplete</p>
                  <p className="text-[11px] text-amber-400/70 mt-0.5">
                    Set your <strong>Semester</strong> and <strong>Session</strong> to
                    see available tests.
                  </p>
                  <button onClick={() => navigate('/student/profile/edit')}
                    className="mt-1.5 text-[11px] font-bold text-amber-400
                      underline cursor-pointer bg-transparent border-0">
                    Complete Profile →
                  </button>
                </div>
              </div>
            )}

            {/* Stats cards */}
            <div className="fade-up grid grid-cols-4 gap-3 mb-5">
              {[
                { id:'live',      label:'Live',      value: testData.live.length,      color:'text-red-400',     icon:'🔴', bg:'bg-red-500/10'     },
                { id:'scheduled', label:'Scheduled', value: testData.scheduled.length, color:'text-blue-400',    icon:'📅', bg:'bg-blue-500/10'    },
                { id:'completed', label:'Completed', value: testData.completed.length, color:'text-emerald-400', icon:'✅', bg:'bg-emerald-500/10' },
                { id:'not_given', label:'Not Given', value: testData.not_given.length, color:'text-gray-400',    icon:'❌', bg:'bg-gray-500/10'    },
              ].map(s => (
                <div key={s.id}
                  onClick={() => setHomeTab(s.id)}
                  className={`bg-[#13151e] border rounded-xl p-4 cursor-pointer
                    transition-all hover:-translate-y-0.5
                    ${homeTab === s.id
                      ? 'border-violet-500/40 bg-violet-500/5'
                      : 'border-white/[0.07] hover:border-white/15'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-white/35 uppercase tracking-wider font-semibold">
                      {s.label}
                    </span>
                    <div className={`w-7 h-7 ${s.bg} rounded-lg flex items-center
                      justify-center text-sm`}>
                      {s.icon}
                    </div>
                  </div>
                  <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
                </div>
              ))}
            </div>

            {/* Tab pills */}
            <div className="flex gap-2 mb-4 flex-wrap">
              {HOME_TABS.map(tab => (
                <button key={tab.id} onClick={() => setHomeTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl
                    text-[11px] font-semibold transition-all cursor-pointer border
                    ${homeTab === tab.id
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-white/5 text-white/40 border-white/10 hover:border-white/20 hover:text-white/60'}`}>
                  {tab.label}
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold
                    ${homeTab === tab.id
                      ? 'bg-white/20 text-white'
                      : 'bg-white/10 text-white/30'}`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl
                px-4 py-3 mb-4 text-red-400 text-[12px]">
                {error}
              </div>
            )}

            {/* Test Cards */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[1,2,3,4].map(i => (
                  <div key={i} className="shimmer bg-[#13151e] rounded-xl h-48
                    border border-white/[0.07]"/>
                ))}
              </div>
            ) : testData[homeTab]?.length === 0 ? (
              <div className="fade-up bg-[#13151e] border border-white/[0.07]
                rounded-2xl p-14 text-center">
                <div className="text-4xl mb-3">
                  {homeTab==='live'      ? '🔴' :
                   homeTab==='scheduled' ? '📅' :
                   homeTab==='completed' ? '✅' : '❌'}
                </div>
                <p className="text-[14px] font-bold text-white/50 mb-1">
                  No {homeTab.replace('_',' ')} tests
                </p>
                <p className="text-[11px] text-white/25 max-w-xs mx-auto leading-relaxed">
                  {homeTab==='live'
                    ? 'No tests are live right now. Check back later.'
                    : homeTab==='scheduled'
                      ? 'No upcoming tests scheduled for your batch.'
                      : homeTab==='completed'
                        ? 'You haven\'t completed any tests yet.'
                        : 'Great! You haven\'t missed any tests.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {testData[homeTab].map((test, idx) => (
                  <StudentTestCard
                    key={test.id}
                    test={test}
                    tab={homeTab}
                    idx={idx}
                    navigate={navigate}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══ RESULTS ══ */}
        {active === 'results' && (
          <div className="max-w-4xl mx-auto px-5 py-6">
            <h2 className="text-[16px] font-bold text-white mb-5">My Results</h2>

            {history.length === 0 ? (
              <div className="bg-[#13151e] border border-white/[0.07] rounded-2xl
                p-14 text-center">
                <div className="text-4xl mb-3">📊</div>
                <p className="text-[14px] font-bold text-white/50">No results yet</p>
                <p className="text-[11px] text-white/25 mt-1">
                  Complete a test to see your results here.
                </p>
              </div>
            ) : (
              <>
                {/* Summary */}
                {historySummary && (
                  <div className="grid grid-cols-4 gap-3 mb-6">
                    {[
                      { label:'Tests Attempted', value: historySummary.total_attempted,      color:'text-violet-400'  },
                      { label:'Average Score',   value: `${historySummary.avg_percentage}%`, color:'text-amber-400'   },
                      { label:'Best Score',      value: `${historySummary.best_score}%`,     color:'text-emerald-400' },
                      { label:'Lowest Score',    value: `${historySummary.worst_score}%`,    color:'text-red-400'     },
                    ].map(s => (
                      <div key={s.label}
                        className="bg-[#13151e] border border-white/[0.07] rounded-xl p-4">
                        <p className="text-[10px] text-white/35 uppercase tracking-wider mb-1">
                          {s.label}
                        </p>
                        <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Result list */}
                <div className="flex flex-col gap-3">
                  {history.map((r, idx) => (
                    <div key={r.attempt_id}
                      className="bg-[#13151e] border border-white/[0.07] rounded-xl
                        p-4 flex items-center gap-4 hover:border-white/15
                        transition-colors fade-up"
                      style={{ animationDelay:`${idx*0.04}s` }}>

                      <div className={`w-12 h-12 rounded-xl flex items-center
                        justify-center text-lg font-extrabold shrink-0
                        ${r.percentage >= 60
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : r.percentage >= 40
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-red-500/20 text-red-400'}`}>
                        {r.grade}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-bold text-white truncate">
                          {r.test_title}
                        </p>
                        <p className="text-[10px] text-white/35 mt-0.5">
                          Sem {r.semester} · {r.session} ·{' '}
                          {r.submitted_at
                            ? new Date(r.submitted_at).toLocaleDateString('en-IN')
                            : '—'}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className={`text-[18px] font-extrabold ${gradeColor(r.percentage)}`}>
                          {r.percentage}%
                        </p>
                        <p className="text-[10px] text-white/35">
                          {r.score}/{r.total_marks} marks
                        </p>
                      </div>

                      <button
                        onClick={() => navigate(`/student/result/${r.attempt_id}`)}
                        className="px-3 py-1.5 bg-violet-500/15 text-violet-400
                          text-[11px] font-bold rounded-lg border border-violet-500/20
                          hover:bg-violet-500/25 transition-colors cursor-pointer
                          shrink-0">
                        Review
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* ══ NOTICES ══ */}
        {active === 'notices' && (
          <div className="max-w-3xl mx-auto px-5 py-6">
            <h2 className="text-[16px] font-bold text-white mb-5">Notice Board</h2>

            {notices.length === 0 ? (
              <div className="bg-[#13151e] border border-white/[0.07] rounded-2xl
                p-14 text-center">
                <div className="text-4xl mb-3">📢</div>
                <p className="text-[14px] font-bold text-white/50">No notices yet</p>
                <p className="text-[11px] text-white/25 mt-1">
                  Your teacher hasn't posted any notices.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {notices.map((n, idx) => {
                  const isNew = new Date(n.created_at) > new Date(Date.now() - 24*60*60*1000)
                  return (
                    <div key={n.id}
                      className={`bg-[#13151e] border rounded-xl p-4 flex gap-3
                        hover:border-white/15 transition-colors fade-up
                        ${isNew ? 'border-violet-500/30' : 'border-white/[0.07]'}`}
                      style={{ animationDelay:`${idx*0.04}s` }}>
                      <div className={`w-9 h-9 rounded-lg flex items-center
                        justify-center text-lg shrink-0
                        ${isNew ? 'bg-violet-500/20' : 'bg-white/5'}`}>
                        📢
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-[12px] font-bold text-white">{n.title}</p>
                          {isNew && (
                            <span className="text-[9px] bg-violet-500 text-white
                              px-1.5 py-0.5 rounded-full font-bold">
                              NEW
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-white/40 leading-relaxed">
                          {n.body}
                        </p>
                        <div className="flex gap-2 mt-2 flex-wrap items-center">
                          <span className="text-[9px] text-white/25">
                            by {n.teacher_name}
                          </span>
                          {n.semester && (
                            <span className="text-[9px] bg-violet-500/15 text-violet-400
                              px-2 py-0.5 rounded-full font-semibold">
                              Sem {n.semester}
                            </span>
                          )}
                          {n.session && (
                            <span className="text-[9px] bg-amber-500/15 text-amber-400
                              px-2 py-0.5 rounded-full font-semibold">
                              {n.session}
                            </span>
                          )}
                          {n.date && (
                            <span className="text-[9px] bg-emerald-500/15 text-emerald-400
                              px-2 py-0.5 rounded-full font-semibold">
                              {n.date}
                            </span>
                          )}
                          <span className="text-[9px] text-white/20 ml-auto">
                            {new Date(n.created_at).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── BOTTOM NAV ── */}
      <div className="bg-[#13151e] border-t border-white/[0.07] px-5 py-2
        flex items-center justify-around sticky bottom-0 z-40 shrink-0">
        {BOTTOM_NAV.map(n => (
          <button key={n.id} onClick={() => setActive(n.id)}
            className={`flex flex-col items-center gap-1 px-6 py-1.5 rounded-xl
              transition-all cursor-pointer border-0 bg-transparent
              ${active === n.id ? 'text-violet-400' : 'text-white/35 hover:text-white/60'}`}>
            <span className="text-lg leading-none">{n.icon}</span>
            <span className="text-[10px] font-semibold">{n.label}</span>
            {active === n.id && (
              <div className="w-1 h-1 rounded-full bg-violet-400"/>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}