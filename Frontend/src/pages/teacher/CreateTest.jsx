import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { uploadPDF, generateQuestions, createTest, scheduleTest } from '../../api/exams'

const STEPS = ['Upload PDF', 'Configure', 'Review & Edit', 'Schedule & Publish']

const DIFFICULTY_OPTIONS = [
  { value:'easy',   label:'Easy',   color:'text-emerald-400', bg:'bg-emerald-500/10 border-emerald-500/30' },
  { value:'medium', label:'Medium', color:'text-amber-400',   bg:'bg-amber-500/10   border-amber-500/30'   },
  { value:'hard',   label:'Hard',   color:'text-red-400',     bg:'bg-red-500/10     border-red-500/30'     },
  { value:'mixed',  label:'Mixed',  color:'text-violet-400',  bg:'bg-violet-500/10  border-violet-500/20'  },
]

const SEMESTER_OPTIONS = [
  {value:'1',label:'1st'},{value:'2',label:'2nd'},{value:'3',label:'3rd'},
  {value:'4',label:'4th'},{value:'5',label:'5th'},{value:'6',label:'6th'},
  {value:'7',label:'7th'},{value:'8',label:'8th'},
]

export default function CreateTest() {
  const { user }   = useAuth()
  const navigate   = useNavigate()
  const tp         = user?.teacher_profile

  const [step,           setStep]           = useState(0)
  const [extractedText,  setExtractedText]  = useState('')
  const [wordCount,      setWordCount]      = useState(0)
  const [questions,      setQuestions]      = useState([])
  const [editingIdx,     setEditingIdx]     = useState(null)
  const [loading,        setLoading]        = useState(false)
  const [savingDraft,    setSavingDraft]    = useState(false)
  const [error,          setError]          = useState('')
  const [uploadProgress, setUploadProgress] = useState(0)
  const [dragOver,       setDragOver]       = useState(false)

  const [config, setConfig] = useState({
    title:            '',
    description:      '',
    num_questions:    10,
    difficulty:       'mixed',
    duration_minutes: 30,
    semester:         '',
    session:          '',
  })

  const [scheduleData, setScheduleData] = useState({
    publish_now:  true,
    scheduled_at: '',
  })

  const ic = `w-full bg-[#1a1d28] border border-white/[0.08] rounded-xl px-4 py-2.5
    text-white text-[13px] placeholder-white/25 outline-none
    focus:border-violet-500/60 transition-colors`

  // ── STEP 0: Upload PDF ──
  const handleUpload = async (file) => {
    if (!file) return
    setError(''); setLoading(true); setUploadProgress(0)
    const formData = new FormData()
    formData.append('file', file)
    try {
      setUploadProgress(40)
      const res = await uploadPDF(formData)
      setUploadProgress(100)
      setExtractedText(res.data.extracted_text)
      setWordCount(res.data.word_count)
      const name = file.name.replace(/\.(pdf|docx)$/i,'').replace(/[-_]/g,' ')
      setConfig(p => ({...p, title: name}))
      setTimeout(() => setStep(1), 400)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to extract text.')
    } finally { setLoading(false); setUploadProgress(0) }
  }

  // ── STEP 1 → 2: Generate ──
  const handleGenerate = async () => {
    if (!config.title.trim()) { setError('Please enter a test title.'); return }
    if (!config.session.trim()) { setError('Please enter session (e.g. 2022-2025).'); return }
    if (!config.semester) { setError('Please select a semester.'); return }
    setError(''); setLoading(true)
    try {
      const res = await generateQuestions({
        extracted_text: extractedText,
        num_questions:  config.num_questions,
        difficulty:     config.difficulty,
      })
      setQuestions(res.data.questions)
      setStep(2)
    } catch (err) {
      setError(err.response?.data?.error || 'AI generation failed.')
    } finally { setLoading(false) }
  }

  // ── Question editing ──
  const updateQuestion = (idx, field, val) => {
    setQuestions(prev => {
      const copy = [...prev]
      copy[idx] = {...copy[idx], [field]: val}
      return copy
    })
  }

  const deleteQuestion = (idx) => {
    setQuestions(prev => prev.filter((_,i) => i !== idx))
    if (editingIdx === idx) setEditingIdx(null)
  }

  const addBlankQuestion = () => {
    setQuestions(prev => [...prev, {
      question_text:'', option_a:'', option_b:'', option_c:'', option_d:'',
      correct_option:'A', explanation:'', marks:1, order: prev.length+1,
    }])
    setEditingIdx(questions.length)
  }

  // ── Save as Draft ──
  const handleSaveDraft = async () => {
    if (!config.title.trim()) { setError('Please enter a test title.'); return }
    setSavingDraft(true); setError('')
    try {
      await createTest({
        ...config,
        extracted_text: extractedText,
        questions,
      })
      navigate('/teacher/dashboard', {
        state: { success: '✅ Test saved as draft successfully!' }
      })
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save draft.')
    } finally { setSavingDraft(false) }
  }

  // ── Schedule & Publish ──
  const handlePublish = async () => {
    if (questions.length === 0) { setError('Add at least one question.'); return }
    if (!config.semester) { setError('Select a semester.'); return }
    if (!config.session.trim()) { setError('Enter a session.'); return }
    if (!scheduleData.publish_now && !scheduleData.scheduled_at) {
      setError('Please set a schedule date and time.')
      return
    }

    setError(''); setLoading(true)
    try {
      // 1. Create test as draft
      const res = await createTest({
        ...config,
        extracted_text: extractedText,
        questions,
      })
      const testId = res.data.test.id

      // 2. Schedule / publish
      const scheduledAt = scheduleData.publish_now
        ? new Date().toISOString()
        : new Date(scheduleData.scheduled_at).toISOString()

      await scheduleTest(testId, { scheduled_at: scheduledAt })

      navigate('/teacher/dashboard', {
        state: {
          success: scheduleData.publish_now
            ? '🚀 Test published successfully! Students can now attempt it.'
            : `📅 Test scheduled for ${new Date(scheduleData.scheduled_at).toLocaleString()}`
        }
      })
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to publish.')
    } finally { setLoading(false) }
  }

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleUpload(file)
  }

  return (
    <div className="min-h-screen bg-[#0c0e14]"
      style={{ fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.1);border-radius:99px}
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        .fade-up{animation:fadeUp .25s ease both}
      `}</style>

      {/* ── TOPBAR ── */}
      <div className="px-6 py-4 bg-[#13151e] border-b border-white/[0.07]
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
            <h1 className="text-[15px] font-bold text-white">Create New Test</h1>
            <p className="text-[11px] text-white/35">{tp?.department} · {tp?.college}</p>
          </div>
        </div>

        {/* Step indicators */}
        <div className="flex items-center gap-1">
          {STEPS.map((s, i) => (
            <div key={i} className="flex items-center gap-1">
              <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full
                text-[11px] font-semibold transition-all
                ${i === step    ? 'bg-violet-600 text-white' :
                  i < step      ? 'bg-emerald-500/20 text-emerald-400' :
                  'bg-white/5 text-white/30'}`}>
                {i < step ? '✓' : i+1}
                <span className="hidden sm:inline">{s}</span>
              </div>
              {i < STEPS.length-1 && (
                <div className={`w-4 h-[2px] rounded-full
                  ${i < step ? 'bg-emerald-500' : 'bg-white/10'}`}/>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">

        {/* Error */}
        {error && (
          <div className="mb-5 flex items-center gap-3 bg-red-500/10
            border border-red-500/30 rounded-xl px-4 py-3 fade-up">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24"
              stroke="#f87171" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <p className="text-red-400 text-[13px] flex-1">{error}</p>
            <button onClick={() => setError('')}
              className="text-red-400/50 hover:text-red-400 border-0
                bg-transparent cursor-pointer text-lg leading-none">✕</button>
          </div>
        )}

        {/* ══════════════════════════
            STEP 0 — Upload PDF
        ══════════════════════════ */}
        {step === 0 && (
          <div className="fade-up">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">Upload Study Material</h2>
              <p className="text-white/40 text-[13px]">
                Upload PDF or Word document — AI will extract content and generate MCQs automatically
              </p>
            </div>

            {/* Drop zone */}
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => document.getElementById('pdf-input').click()}
              className={`relative border-2 border-dashed rounded-2xl p-14 text-center
                transition-all cursor-pointer group
                ${dragOver
                  ? 'border-violet-500 bg-violet-500/10'
                  : 'border-white/10 hover:border-violet-500/50 hover:bg-violet-500/5'}`}>

              <input id="pdf-input" type="file" accept=".pdf,.docx"
                className="hidden"
                onChange={e => handleUpload(e.target.files[0])}/>

              {loading ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-violet-500/20
                    flex items-center justify-center">
                    <svg width="24" height="24" fill="none" viewBox="0 0 24 24"
                      stroke="#7c6fff" strokeWidth={2}
                      style={{ animation:'spin 1s linear infinite' }}>
                      <circle cx="12" cy="12" r="10" strokeOpacity=".25"/>
                      <path d="M4 12a8 8 0 018-8" stroke="#7c6fff"/>
                    </svg>
                  </div>
                  <div className="w-64">
                    <div className="flex justify-between text-[11px] text-white/40 mb-1.5">
                      <span>Extracting text...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-violet-500 rounded-full transition-all"
                        style={{ width:`${uploadProgress}%` }}/>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-2xl bg-violet-500/15
                    flex items-center justify-center mx-auto mb-4
                    group-hover:bg-violet-500/25 transition-colors">
                    <svg width="28" height="28" fill="none" viewBox="0 0 24 24"
                      stroke="#7c6fff" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round"
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
                    </svg>
                  </div>
                  <p className="text-[15px] font-bold text-white mb-1">
                    {dragOver ? 'Drop it here!' : 'Drag & drop your file here'}
                  </p>
                  <p className="text-[12px] text-white/35 mb-4">or click to browse</p>
                  <div className="flex justify-center gap-3">
                    {['.PDF', '.DOCX'].map(t => (
                      <span key={t} className="text-[10px] font-bold px-3 py-1
                        bg-white/5 text-white/40 rounded-full border border-white/10">
                        {t}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Tips */}
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { icon:'📄', title:'Clear text content', desc:'Text-based PDFs work best.' },
                { icon:'📏', title:'5–50 pages optimal', desc:'Focused content gives best AI results.' },
                { icon:'🎯', title:'Single subject',     desc:'Single-topic materials produce better questions.' },
              ].map(tip => (
                <div key={tip.title}
                  className="bg-[#13151e] border border-white/[0.07] rounded-xl p-4 flex gap-3">
                  <span className="text-xl flex-shrink-0">{tip.icon}</span>
                  <div>
                    <p className="text-[12px] font-semibold text-white mb-0.5">{tip.title}</p>
                    <p className="text-[11px] text-white/35 leading-relaxed">{tip.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ══════════════════════════
            STEP 1 — Configure
        ══════════════════════════ */}
        {step === 1 && (
          <div className="fade-up">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">Configure Your Test</h2>
              <p className="text-white/40 text-[13px]">
                Set test details — AI will generate questions based on your configuration
              </p>
            </div>

            {/* Extracted preview */}
            <div className="bg-[#13151e] border border-white/[0.07] rounded-xl p-4 mb-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[12px] font-semibold text-white flex items-center gap-2">
                  <span className="text-emerald-400">✓</span> Text extracted successfully
                </p>
                <span className="text-[10px] text-white/35 bg-white/5 px-2 py-1 rounded-full">
                  {wordCount.toLocaleString()} words
                </span>
              </div>
              <p className="text-[11px] text-white/35 leading-relaxed line-clamp-3">
                {extractedText.slice(0,300)}...
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {/* Left column */}
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-white/35 uppercase
                    tracking-wider mb-1.5 block">Test Title *</label>
                  <input className={ic} placeholder="e.g. Python Basics MCQ"
                    value={config.title}
                    onChange={e => setConfig(p => ({...p, title: e.target.value}))}/>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-white/35 uppercase
                    tracking-wider mb-1.5 block">Description</label>
                  <textarea className={`${ic} resize-none`} rows={3}
                    placeholder="Brief description of what this test covers..."
                    value={config.description}
                    onChange={e => setConfig(p => ({...p, description: e.target.value}))}/>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-white/35 uppercase
                      tracking-wider mb-1.5 block">Duration (min)</label>
                    <input className={ic} type="number" min={5} max={180}
                      value={config.duration_minutes}
                      onChange={e => setConfig(p => ({...p, duration_minutes: e.target.value}))}/>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-white/35 uppercase
                      tracking-wider mb-1.5 block">No. of Questions</label>
                    <input className={ic} type="number" min={5} max={50}
                      value={config.num_questions}
                      onChange={e => setConfig(p => ({...p, num_questions: e.target.value}))}/>
                  </div>
                </div>
              </div>

              {/* Right column */}
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-white/35 uppercase
                    tracking-wider mb-2 block">Difficulty Level</label>
                  <div className="grid grid-cols-2 gap-2">
                    {DIFFICULTY_OPTIONS.map(d => (
                      <button key={d.value} type="button"
                        onClick={() => setConfig(p => ({...p, difficulty: d.value}))}
                        className={`py-2.5 rounded-xl border text-[12px] font-semibold
                          transition-all cursor-pointer
                          ${config.difficulty === d.value
                            ? `${d.bg} ${d.color}`
                            : 'bg-white/5 text-white/30 border-white/10 hover:border-white/20'}`}>
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-white/35 uppercase
                    tracking-wider mb-2 block">Target Semester *</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {SEMESTER_OPTIONS.map(s => (
                      <button key={s.value} type="button"
                        onClick={() => setConfig(p => ({...p, semester: s.value}))}
                        className={`py-2 rounded-lg text-[11px] font-bold
                          transition-all cursor-pointer border
                          ${config.semester === s.value
                            ? 'bg-violet-500/20 text-violet-400 border-violet-500/50'
                            : 'bg-white/5 text-white/30 border-white/10 hover:border-white/20'}`}>
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-white/35 uppercase
                    tracking-wider mb-1.5 block">Target Session *</label>
                  <input className={ic} placeholder="e.g. 2022-2025"
                    value={config.session}
                    onChange={e => setConfig(p => ({...p, session: e.target.value}))}/>
                  <p className="text-[10px] text-white/25 mt-1">
                    Only students with this session will see this test
                  </p>
                </div>
              </div>
            </div>

            {/* Target preview */}
            <div className="mt-5 bg-violet-500/10 border border-violet-500/20
              rounded-xl p-4 flex items-center gap-4">
              <span className="text-2xl">🎯</span>
              <div>
                <p className="text-[12px] font-bold text-violet-300 mb-0.5">
                  This test will be visible to:
                </p>
                <p className="text-[12px] text-violet-300/60">
                  {tp?.department || 'Your Department'} · Semester {config.semester || '?'} ·
                  Session {config.session || '?'} · {tp?.college || 'Your College'}
                </p>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setStep(0)}
                className="px-5 py-2.5 rounded-xl border border-white/10
                  text-white/50 text-[13px] font-semibold hover:bg-white/5
                  transition-colors cursor-pointer bg-transparent">
                ← Back
              </button>
              <button onClick={handleGenerate} disabled={loading}
                className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700
                  text-white text-[13px] font-bold transition-colors
                  disabled:opacity-50 cursor-pointer border-0
                  flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <svg width="14" height="14" fill="none" viewBox="0 0 24 24"
                      stroke="white" strokeWidth={2}
                      style={{ animation:'spin 1s linear infinite' }}>
                      <circle cx="12" cy="12" r="10" strokeOpacity=".25"/>
                      <path d="M4 12a8 8 0 018-8"/>
                    </svg>
                    AI is generating questions...
                  </>
                ) : '✨ Generate Questions with AI →'}
              </button>
            </div>
          </div>
        )}

        {/* ══════════════════════════
            STEP 2 — Review & Edit
        ══════════════════════════ */}
        {step === 2 && (
          <div className="fade-up">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-bold text-white">Review Questions</h2>
                <p className="text-[12px] text-white/35 mt-0.5">
                  {questions.length} questions · Edit, delete or add more before publishing
                </p>
              </div>
              <button onClick={addBlankQuestion}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-500/15
                  text-emerald-400 text-[12px] font-bold rounded-xl
                  border border-emerald-500/30 hover:bg-emerald-500/25
                  transition-colors cursor-pointer">
                + Add Question
              </button>
            </div>

            {/* Questions list */}
            <div className="space-y-3 mb-6">
              {questions.map((q, idx) => (
                <div key={idx}
                  className={`bg-[#13151e] border rounded-xl overflow-hidden transition-all
                    ${editingIdx === idx
                      ? 'border-violet-500/50'
                      : 'border-white/[0.07] hover:border-white/15'}`}>

                  {/* Question header */}
                  <div className="flex items-start gap-3 p-4 cursor-pointer"
                    onClick={() => setEditingIdx(editingIdx === idx ? null : idx)}>
                    <span className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400
                      text-[11px] font-bold flex items-center justify-center
                      flex-shrink-0 mt-0.5">
                      {idx+1}
                    </span>
                    <div className="flex-1 min-w-0">
                      {editingIdx === idx ? (
                        <textarea className={`${ic} resize-none w-full`} rows={2}
                          value={q.question_text}
                          onChange={e => updateQuestion(idx,'question_text',e.target.value)}
                          onClick={e => e.stopPropagation()}/>
                      ) : (
                        <p className="text-[13px] text-white leading-snug">
                          {q.question_text ||
                            <span className="text-white/30 italic">No question text</span>}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full
                        ${q.correct_option==='A' ? 'bg-emerald-500/20 text-emerald-400' :
                          q.correct_option==='B' ? 'bg-blue-500/20    text-blue-400'    :
                          q.correct_option==='C' ? 'bg-amber-500/20   text-amber-400'   :
                                                   'bg-red-500/20     text-red-400'}`}>
                        Ans: {q.correct_option}
                      </span>
                      <button
                        onClick={e => { e.stopPropagation(); deleteQuestion(idx) }}
                        className="w-6 h-6 rounded-lg bg-red-500/10 text-red-400
                          flex items-center justify-center border-0 cursor-pointer
                          hover:bg-red-500/20 transition-colors text-[12px]">
                        ✕
                      </button>
                    </div>
                  </div>

                  {/* Expanded edit */}
                  {editingIdx === idx && (
                    <div className="px-4 pb-4 border-t border-white/[0.06]">
                      <div className="grid grid-cols-2 gap-2.5 mt-3">
                        {['A','B','C','D'].map(opt => (
                          <div key={opt}
                            className={`flex items-center gap-2 rounded-lg p-2.5 border
                              ${q.correct_option === opt
                                ? 'bg-emerald-500/10 border-emerald-500/30'
                                : 'bg-white/5 border-white/[0.07]'}`}>
                            <button type="button"
                              onClick={() => updateQuestion(idx,'correct_option',opt)}
                              className={`w-5 h-5 rounded-full border-2 flex-shrink-0
                                cursor-pointer flex items-center justify-center transition-all
                                ${q.correct_option===opt
                                  ? 'border-emerald-500 bg-emerald-500'
                                  : 'border-white/20 bg-transparent hover:border-white/40'}`}>
                              {q.correct_option===opt && (
                                <span className="text-white text-[8px] font-bold">✓</span>
                              )}
                            </button>
                            <span className="text-[10px] font-bold text-white/40 w-3">{opt}</span>
                            <input
                              className="flex-1 bg-transparent text-[12px] text-white
                                placeholder-white/20 outline-none border-0"
                              placeholder={`Option ${opt}`}
                              value={q[`option_${opt.toLowerCase()}`] || ''}
                              onChange={e => updateQuestion(idx,`option_${opt.toLowerCase()}`,e.target.value)}/>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3">
                        <p className="text-[10px] text-white/30 mb-1.5 uppercase tracking-wide font-semibold">
                          Explanation (optional)
                        </p>
                        <textarea className={`${ic} resize-none`} rows={2}
                          placeholder="Why is this the correct answer?"
                          value={q.explanation || ''}
                          onChange={e => updateQuestion(idx,'explanation',e.target.value)}/>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* ── Action buttons — Step 2 ── */}
            <div className="flex gap-3">
              <button onClick={() => setStep(1)}
                className="px-5 py-2.5 rounded-xl border border-white/10
                  text-white/50 text-[13px] font-semibold hover:bg-white/5
                  transition-colors cursor-pointer bg-transparent">
                ← Back
              </button>

              {/* SAVE AS DRAFT */}
              <button
                onClick={handleSaveDraft}
                disabled={savingDraft || !config.title.trim()}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl
                  border border-amber-500/40 text-amber-400 text-[13px] font-semibold
                  bg-amber-500/10 hover:bg-amber-500/20
                  transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                {savingDraft ? (
                  <>
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24"
                      stroke="currentColor" strokeWidth={2}
                      style={{ animation:'spin 1s linear infinite' }}>
                      <circle cx="12" cy="12" r="10" strokeOpacity=".25"/>
                      <path d="M4 12a8 8 0 018-8"/>
                    </svg>
                    Saving...
                  </>
                ) : (
                  <>
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24"
                      stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round"
                        d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"/>
                    </svg>
                    Save as Draft
                  </>
                )}
              </button>

              {/* SCHEDULE & PUBLISH */}
              <button
                onClick={() => setStep(3)}
                disabled={questions.length === 0}
                className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700
                  text-white text-[13px] font-bold transition-colors
                  cursor-pointer border-0 disabled:opacity-50
                  flex items-center justify-center gap-2">
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24"
                  stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                </svg>
                Schedule & Publish →
              </button>
            </div>
          </div>
        )}

        {/* ══════════════════════════
            STEP 3 — Schedule & Publish
        ══════════════════════════ */}
        {step === 3 && (
          <div className="fade-up max-w-xl mx-auto">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-violet-500/20 flex items-center
                justify-center mx-auto mb-4 text-3xl">🚀</div>
              <h2 className="text-2xl font-bold text-white mb-2">Schedule & Publish</h2>
              <p className="text-white/40 text-[13px]">
                Set the date and time for this test to go live for students
              </p>
            </div>

            {/* Test summary */}
            <div className="bg-[#13151e] border border-white/[0.07] rounded-2xl p-5 mb-5">
              <h3 className="text-[14px] font-bold text-white mb-3">{config.title}</h3>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label:'Questions',  value: `${questions.length} questions` },
                  { label:'Duration',   value: `${config.duration_minutes} minutes` },
                  { label:'Difficulty', value: config.difficulty                     },
                  { label:'Marks',      value: `${questions.length} marks`           },
                  { label:'Semester',   value: `Semester ${config.semester}`         },
                  { label:'Session',    value: config.session                         },
                  { label:'Department', value: tp?.department                         },
                  { label:'College',    value: tp?.college                            },
                ].map(item => (
                  <div key={item.label} className="bg-[#1a1d28] rounded-xl p-2.5">
                    <p className="text-[9px] text-white/35 uppercase tracking-wide mb-0.5">
                      {item.label}
                    </p>
                    <p className="text-[12px] font-bold text-white capitalize">
                      {item.value || '—'}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Publishing options */}
            <div className="bg-[#13151e] border border-white/[0.07] rounded-2xl p-5 mb-5">
              <p className="text-[13px] font-bold text-white mb-4">Publishing Options</p>

              {/* Toggle */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <button type="button"
                  onClick={() => setScheduleData(p => ({...p, publish_now: true}))}
                  className={`py-3 rounded-xl border text-[12px] font-bold
                    transition-all cursor-pointer
                    ${scheduleData.publish_now
                      ? 'bg-violet-500/20 border-violet-500/50 text-violet-400'
                      : 'bg-white/5 border-white/10 text-white/40 hover:border-white/20'}`}>
                  🚀 Publish Now
                </button>
                <button type="button"
                  onClick={() => setScheduleData(p => ({...p, publish_now: false}))}
                  className={`py-3 rounded-xl border text-[12px] font-bold
                    transition-all cursor-pointer
                    ${!scheduleData.publish_now
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-400'
                      : 'bg-white/5 border-white/10 text-white/40 hover:border-white/20'}`}>
                  📅 Schedule for Later
                </button>
              </div>

              {/* Schedule date picker */}
              {!scheduleData.publish_now && (
                <div className="mb-3">
                  <label className="text-[10px] font-bold text-white/35 uppercase
                    tracking-wider mb-1.5 block">Test Date & Time *</label>
                  <input type="datetime-local" className={ic}
                    value={scheduleData.scheduled_at}
                    onChange={e => setScheduleData(p => ({...p, scheduled_at: e.target.value}))}/>
                  <p className="text-[10px] text-white/25 mt-1.5">
                    Test goes live at this time and auto-closes after{' '}
                    <strong className="text-white/40">{config.duration_minutes} minutes</strong>
                  </p>
                </div>
              )}

              {/* Info box */}
              <div className={`rounded-xl p-3 ${
                scheduleData.publish_now
                  ? 'bg-violet-500/10 border border-violet-500/20'
                  : 'bg-amber-500/10 border border-amber-500/20'
              }`}>
                <p className={`text-[12px] ${
                  scheduleData.publish_now ? 'text-violet-300' : 'text-amber-300'
                }`}>
                  {scheduleData.publish_now
                    ? `✓ Test goes live immediately and auto-closes after ${config.duration_minutes} minutes`
                    : scheduleData.scheduled_at
                      ? `📅 Test goes live on ${new Date(scheduleData.scheduled_at).toLocaleString()} and closes after ${config.duration_minutes} minutes`
                      : `⏰ Set a date and time above`
                  }
                </p>
              </div>
            </div>

            {/* Target audience */}
            <div className="bg-violet-500/10 border border-violet-500/20 rounded-xl p-4 mb-6">
              <p className="text-[12px] font-bold text-violet-300 mb-1">🎯 Visible to:</p>
              <p className="text-[12px] text-violet-300/60">
                {tp?.department} · Semester {config.semester} ·
                Session {config.session} · {tp?.university}
              </p>
              <p className="text-[11px] text-violet-300/40 mt-1">
                One attempt per student · No resume · Auto-closes after duration ends
              </p>
            </div>

            {/* ── Action buttons — Step 3 ── */}
            <div className="flex gap-3">
              <button onClick={() => setStep(2)}
                className="px-5 py-3 rounded-xl border border-white/10
                  text-white/50 text-[13px] font-semibold hover:bg-white/5
                  transition-colors cursor-pointer bg-transparent">
                ← Edit Questions
              </button>

              {/* SAVE AS DRAFT — also available here */}
              <button
                onClick={handleSaveDraft}
                disabled={savingDraft}
                className="flex items-center gap-2 px-5 py-3 rounded-xl
                  border border-amber-500/40 text-amber-400 text-[13px] font-semibold
                  bg-amber-500/10 hover:bg-amber-500/20
                  transition-all cursor-pointer disabled:opacity-50">
                {savingDraft ? (
                  <>
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24"
                      stroke="currentColor" strokeWidth={2}
                      style={{ animation:'spin 1s linear infinite' }}>
                      <circle cx="12" cy="12" r="10" strokeOpacity=".25"/>
                      <path d="M4 12a8 8 0 018-8"/>
                    </svg>
                    Saving...
                  </>
                ) : (
                  <>
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24"
                      stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round"
                        d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"/>
                    </svg>
                    Save as Draft
                  </>
                )}
              </button>

              {/* PUBLISH */}
              <button
                onClick={handlePublish}
                disabled={loading || (!scheduleData.publish_now && !scheduleData.scheduled_at)}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600
                  hover:from-violet-700 hover:to-indigo-700 text-white text-[13px] font-bold
                  transition-all cursor-pointer border-0 disabled:opacity-50
                  flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <svg width="14" height="14" fill="none" viewBox="0 0 24 24"
                      stroke="white" strokeWidth={2}
                      style={{ animation:'spin 1s linear infinite' }}>
                      <circle cx="12" cy="12" r="10" strokeOpacity=".25"/>
                      <path d="M4 12a8 8 0 018-8"/>
                    </svg>
                    Processing...
                  </>
                ) : scheduleData.publish_now ? '🚀 Publish Now' : '📅 Schedule Test'}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}