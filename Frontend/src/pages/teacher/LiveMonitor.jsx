import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getLiveMonitor } from '../../api/exams'

export default function LiveMonitor() {
  const { testId } = useParams()
  const navigate   = useNavigate()
  const [data,     setData]    = useState(null)
  const [loading,  setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState(null)
  const [filter,   setFilter]  = useState('all')
  const intervalRef = useRef(null)

  const fetchData = () => {
    getLiveMonitor(testId)
      .then(res => {
        setData(res.data)
        setLastUpdate(new Date())
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    fetchData()
    // Auto refresh every 5 seconds
    intervalRef.current = setInterval(fetchData, 5000)
    return () => clearInterval(intervalRef.current)
  }, [testId])

  if (loading) return (
    <div className="min-h-screen bg-[#0c0e14] flex items-center justify-center"
      style={{ fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
      <div className="text-center">
        <div className="text-4xl mb-3">📡</div>
        <p className="text-white/40 text-[14px]">Loading monitor...</p>
      </div>
    </div>
  )

  if (!data) return null

  const { test, summary, students } = data

  const filtered = students.filter(s => {
    if (filter === 'online')    return s.is_online
    if (filter === 'submitted') return ['submitted','auto_submitted'].includes(s.status)
    if (filter === 'offline')   return !s.is_online && s.status === 'started'
    return true
  })

  const tabColor = (count) =>
    count === 0 ? '#22c55e' : count === 1 ? '#f59e0b' : count >= 2 ? '#ef4444' : '#ef4444'

  const statusBadge = (s) => {
    if (s.status === 'submitted')      return { label:'Submitted',      cls:'bg-emerald-500/20 text-emerald-400' }
    if (s.status === 'auto_submitted') return { label:'Auto Submitted', cls:'bg-amber-500/20   text-amber-400'   }
    if (s.is_online)                   return { label:'● Online',       cls:'bg-blue-500/20    text-blue-400'    }
    return                                    { label:'Offline',        cls:'bg-gray-500/20    text-gray-400'    }
  }

  const formatTime = (dt) => {
    if (!dt) return '—'
    return new Date(dt).toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit', second:'2-digit' })
  }

  return (
    <div className="min-h-screen bg-[#0c0e14]"
      style={{ fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.1);border-radius:99px}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        .pulse{animation:pulse 2s infinite}
        @keyframes fadeUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        .fade-up{animation:fadeUp .2s ease both}
      `}</style>

      {/* ── HEADER ── */}
      <div className="bg-[#13151e] border-b border-white/[0.07] px-6 py-3.5
        flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/teacher/dashboard')}
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10
              flex items-center justify-center border-0 cursor-pointer transition-colors">
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24"
              stroke="rgba(255,255,255,0.6)" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="pulse w-2 h-2 bg-red-500 rounded-full inline-block"/>
              <h1 className="text-[15px] font-bold text-white">Live Monitor</h1>
            </div>
            <p className="text-[11px] text-white/35 mt-0.5">{test.title}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {lastUpdate && (
            <p className="text-[10px] text-white/25">
              Updated: {formatTime(lastUpdate)}
            </p>
          )}
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-400
            bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
            <span className="pulse w-1.5 h-1.5 bg-emerald-400 rounded-full"/>
            Auto-refreshing every 5s
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">

        {/* ── SUMMARY CARDS ── */}
        <div className="grid grid-cols-6 gap-3 mb-6 fade-up">
          {[
            { label:'Total Students', value: summary.total_students, color:'text-white',         icon:'👥' },
            { label:'Online Now',     value: summary.online,         color:'text-blue-400',      icon:'🟢' },
            { label:'Submitted',      value: summary.submitted,      color:'text-emerald-400',   icon:'✅' },
            { label:'Avg Score',      value: summary.avg_score != null ? `${summary.avg_score}%` : '—', color:'text-amber-400', icon:'📊' },
            { label:'Highest',        value: summary.highest_score != null ? `${summary.highest_score}%` : '—', color:'text-emerald-400', icon:'🏆' },
            { label:'Lowest',         value: summary.lowest_score  != null ? `${summary.lowest_score}%`  : '—', color:'text-red-400',     icon:'📉' },
          ].map(s => (
            <div key={s.label}
              className="bg-[#13151e] border border-white/[0.07] rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] text-white/35 uppercase tracking-wider">{s.label}</p>
                <span className="text-sm">{s.icon}</span>
              </div>
              <p className={`text-2xl font-extrabold leading-none ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* ── TEST INFO ── */}
        <div className="bg-[#13151e] border border-white/[0.07] rounded-xl
          p-4 mb-5 flex items-center gap-6 flex-wrap">
          <div>
            <p className="text-[10px] text-white/35 uppercase tracking-wider mb-0.5">Status</p>
            <span className={`text-[11px] font-bold px-2 py-1 rounded-full
              ${test.status === 'published'
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-gray-500/20 text-gray-400'}`}>
              {test.status === 'published' ? '🟢 Live' : '✅ Completed'}
            </span>
          </div>
          <div>
            <p className="text-[10px] text-white/35 uppercase tracking-wider mb-0.5">Duration</p>
            <p className="text-[12px] font-bold text-white">{test.duration_minutes} min</p>
          </div>
          <div>
            <p className="text-[10px] text-white/35 uppercase tracking-wider mb-0.5">Started At</p>
            <p className="text-[12px] font-bold text-white">{formatTime(test.scheduled_at)}</p>
          </div>
          {test.expires_at && (
            <div>
              <p className="text-[10px] text-white/35 uppercase tracking-wider mb-0.5">Closes At</p>
              <p className="text-[12px] font-bold text-red-400">{formatTime(test.expires_at)}</p>
            </div>
          )}
          <div>
            <p className="text-[10px] text-white/35 uppercase tracking-wider mb-0.5">Questions</p>
            <p className="text-[12px] font-bold text-white">{test.total_questions} Qs · {test.total_marks} marks</p>
          </div>
        </div>

        {/* ── FILTER TABS ── */}
        <div className="flex gap-2 mb-4">
          {[
            { id:'all',       label:'All Students', count: students.length },
            { id:'online',    label:'🟢 Online',    count: students.filter(s=>s.is_online).length },
            { id:'submitted', label:'✅ Submitted',  count: students.filter(s=>['submitted','auto_submitted'].includes(s.status)).length },
            { id:'offline',   label:'🔴 Offline',   count: students.filter(s=>!s.is_online && s.status==='started').length },
          ].map(f => (
            <button key={f.id} onClick={() => setFilter(f.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[12px]
                font-semibold transition-all cursor-pointer border
                ${filter === f.id
                  ? 'bg-violet-600 text-white border-violet-600'
                  : 'bg-white/5 text-white/40 border-white/10 hover:border-white/20'}`}>
              {f.label}
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold
                ${filter === f.id ? 'bg-white/20 text-white' : 'bg-white/10 text-white/30'}`}>
                {f.count}
              </span>
            </button>
          ))}
        </div>

        {/* ── STUDENT TABLE ── */}
        {filtered.length === 0 ? (
          <div className="bg-[#13151e] border border-white/[0.07] rounded-2xl
            p-12 text-center">
            <p className="text-white/40 text-[13px]">No students in this category</p>
          </div>
        ) : (
          <div className="bg-[#13151e] border border-white/[0.07] rounded-xl overflow-hidden">

            {/* Table header */}
            <div className="grid px-5 py-3 bg-[#1a1d28] border-b border-white/[0.06]"
              style={{ gridTemplateColumns:'1.5fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr' }}>
              {['Student','Roll No.','Status','Progress','Tab Switches','Time Spent','Score','Submitted At'].map(h => (
                <span key={h} className="text-[9px] font-bold uppercase tracking-wider text-white/30">
                  {h}
                </span>
              ))}
            </div>

            {/* Rows */}
            {filtered.map((s, idx) => {
              const badge  = statusBadge(s)
              const isSubmitted = ['submitted','auto_submitted'].includes(s.status)
              return (
                <div key={s.attempt_id}
                  className={`grid px-5 py-3.5 border-b border-white/[0.05]
                    last:border-0 items-center fade-up
                    ${s.is_online ? 'hover:bg-blue-500/5' : 'hover:bg-white/[0.02]'}
                    transition-colors`}
                  style={{
                    gridTemplateColumns: '1.5fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr',
                    animationDelay: `${idx * 0.03}s`,
                  }}>

                  {/* Name */}
                  <div className="flex items-center gap-2.5">
                    <div className={`w-7 h-7 rounded-full flex items-center
                      justify-center text-[10px] font-bold flex-shrink-0
                      ${s.is_online
                        ? 'bg-blue-500/20 text-blue-400'
                        : isSubmitted
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-gray-500/20 text-gray-400'}`}>
                      {s.student_name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}
                    </div>
                    <p className="text-[12px] font-semibold text-white truncate">
                      {s.student_name}
                    </p>
                  </div>

                  {/* Roll */}
                  <p className="text-[11px] text-white/50">{s.roll_number}</p>

                  {/* Status badge */}
                  <span className={`text-[10px] font-bold px-2 py-0.5
                    rounded-full w-fit ${badge.cls}`}>
                    {badge.label}
                  </span>

                  {/* Progress bar */}
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-violet-500 rounded-full transition-all"
                          style={{
                            width: test.total_questions > 0
                              ? `${Math.min(100, (s.answers_given / test.total_questions) * 100)}%`
                              : '0%'
                          }}/>
                      </div>
                      <span className="text-[10px] text-white/40 flex-shrink-0">
                        {s.answers_given}/{test.total_questions}
                      </span>
                    </div>
                    {s.is_online && (
                      <p className="text-[9px] text-blue-400 mt-0.5">
                        Q{s.current_question + 1} now
                      </p>
                    )}
                  </div>

                  {/* Tab switches */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13px] font-bold"
                      style={{ color: tabColor(s.tab_switches) }}>
                      {s.tab_switches}
                    </span>
                    {s.tab_switches > 0 && (
                      <span className="text-[9px]">
                        {s.tab_switches === 1 ? '⚠️' : '🚨'}
                      </span>
                    )}
                  </div>

                  {/* Time spent */}
                  <p className="text-[11px] text-white/50">
                    {s.time_spent_min != null ? `${s.time_spent_min} min` : '—'}
                  </p>

                  {/* Score */}
                  <div>
                    {s.score != null ? (
                      <>
                        <p className={`text-[13px] font-bold
                          ${s.percentage >= 60
                            ? 'text-emerald-400'
                            : s.percentage >= 40 ? 'text-amber-400' : 'text-red-400'}`}>
                          {s.percentage}%
                        </p>
                        <p className="text-[9px] text-white/30">
                          {s.score}/{s.total_marks}
                        </p>
                      </>
                    ) : (
                      <p className="text-[11px] text-white/25">Pending</p>
                    )}
                  </div>

                  {/* Submitted at */}
                  <p className="text-[11px] text-white/40">
                    {s.submitted_at ? formatTime(s.submitted_at) : '—'}
                  </p>
                </div>
              )
            })}
          </div>
        )}

        {/* ── BOTTOM LEGEND ── */}
        <div className="mt-4 flex items-center gap-6 text-[11px] text-white/30">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-emerald-400 rounded-full"/>
            Tab switches: 0 = Safe
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-amber-400 rounded-full"/>
            1 switch = Warning
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-red-400 rounded-full"/>
            2+ switches = Danger
          </span>
          <span className="ml-auto text-[10px]">
            Refreshes automatically every 5 seconds
          </span>
        </div>
      </div>
    </div>
  )
}