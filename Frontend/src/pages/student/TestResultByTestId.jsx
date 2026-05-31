import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import API from '../../api/auth'

export default function TestResultByTestId() {
  const { testId } = useParams()
  const navigate   = useNavigate()
  const { user }   = useAuth()
  const [result,   setResult]  = useState(null)
  const [loading,  setLoading] = useState(true)

  useEffect(() => {
    // Get attempt for this test
    API.get(`/exams/student/available/`)
      .then(() => {
        // Find the attempt by searching history
        return API.get('/exams/student/results/history/')
      })
      .then(res => {
        const match = res.data.results.find(r => r.test_id == testId)
        if (match) {
          // Now get full result
          return API.get(`/exams/student/attempt/${match.attempt_id}/result/`)
            .then(r => setResult(r.data))
        }
      })
      .catch(() => navigate('/student/dashboard'))
      .finally(() => setLoading(false))
  }, [testId])

  if (loading) return (
    <div style={{ minHeight:'100vh', background:'#0c0e14',
      display:'flex', alignItems:'center', justifyContent:'center' }}>
      <p style={{ color:'rgba(255,255,255,0.4)', fontFamily:'sans-serif' }}>Loading result...</p>
    </div>
  )

  if (!result) return (
    <div style={{ minHeight:'100vh', background:'#0c0e14',
      display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ textAlign:'center', color:'white', fontFamily:'sans-serif' }}>
        <p style={{ fontSize:'48px', marginBottom:'12px' }}>😕</p>
        <p>Result not found</p>
        <button onClick={() => navigate('/student/dashboard')}
          style={{ marginTop:'16px', background:'#7c3aed', color:'white',
            border:'none', padding:'8px 20px', borderRadius:'8px', cursor:'pointer' }}>
          Back to Dashboard
        </button>
      </div>
    </div>
  )

  // Reuse TestResult component logic
  const { score, total_marks, percentage, tab_switches, test_title, responses } = result
  const correct   = responses.filter(r => r.is_correct).length
  const incorrect = responses.filter(r => !r.is_correct && r.selected_option).length
  const skipped   = responses.filter(r => !r.selected_option).length
  const grade     = percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' :
                    percentage >= 70 ? 'B+' : percentage >= 60 ? 'B' :
                    percentage >= 50 ? 'C'  : 'F'
  const gradeColor = percentage >= 60 ? '#22c55e' : percentage >= 40 ? '#f59e0b' : '#ef4444'

  const [reviewIdx, setReviewIdx] = useState(null)

  return (
    <div style={{ minHeight:'100vh', background:'#0c0e14',
      fontFamily:"'Plus Jakarta Sans',Arial,sans-serif", color:'white' }}>

      {/* Header */}
      <div style={{ background:'#13151e', borderBottom:'1px solid rgba(255,255,255,0.07)',
        padding:'14px 24px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <p style={{ margin:0, fontWeight:'700', fontSize:'14px' }}>Test Result</p>
          <p style={{ margin:0, fontSize:'11px', color:'rgba(255,255,255,0.35)' }}>{test_title}</p>
        </div>
        <button onClick={() => navigate('/student/dashboard')}
          style={{ background:'#7c3aed', color:'white', border:'none',
            padding:'8px 16px', borderRadius:'8px', cursor:'pointer',
            fontSize:'12px', fontWeight:'700' }}>
          Back to Dashboard
        </button>
      </div>

      <div style={{ maxWidth:'800px', margin:'0 auto', padding:'32px 24px' }}>

        {/* Score */}
        <div style={{ background:'#13151e', border:'1px solid rgba(255,255,255,0.07)',
          borderRadius:'16px', padding:'32px', textAlign:'center', marginBottom:'24px' }}>
          <div style={{ fontSize:'64px', fontWeight:'800', color: gradeColor,
            lineHeight:'1', marginBottom:'8px' }}>
            {percentage}%
          </div>
          <div style={{ fontSize:'24px', fontWeight:'700', color: gradeColor, marginBottom:'4px' }}>
            Grade: {grade}
          </div>
          <p style={{ color:'rgba(255,255,255,0.4)', fontSize:'13px', margin:'0 0 24px' }}>
            {score} / {total_marks} marks
          </p>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)',
            gap:'12px', maxWidth:'480px', margin:'0 auto' }}>
            {[
              { label:'Correct',   value: correct,     color:'#22c55e' },
              { label:'Incorrect', value: incorrect,   color:'#ef4444' },
              { label:'Skipped',   value: skipped,     color:'#f59e0b' },
              { label:'Tab Sw.',   value: tab_switches, color: tab_switches > 0 ? '#ef4444' : '#22c55e' },
            ].map(s => (
              <div key={s.label} style={{ background:'rgba(255,255,255,0.04)',
                borderRadius:'10px', padding:'12px 8px' }}>
                <div style={{ fontSize:'22px', fontWeight:'800', color: s.color }}>{s.value}</div>
                <div style={{ fontSize:'10px', color:'rgba(255,255,255,0.35)',
                  textTransform:'uppercase', letterSpacing:'0.5px', marginTop:'2px' }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Question review */}
        <h3 style={{ fontSize:'14px', fontWeight:'700', marginBottom:'12px', color:'white' }}>
          Question Review
        </h3>
        <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
          {responses.map((resp, idx) => {
            const isOpen    = reviewIdx === idx
            const correct_a = resp.correct_option
            const selected  = resp.selected_option
            const isCorrect = resp.is_correct
            return (
              <div key={resp.question_id}
                style={{ background:'#13151e',
                  border:`1px solid ${isCorrect ? 'rgba(34,197,94,0.3)' : selected ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.07)'}`,
                  borderRadius:'12px', overflow:'hidden' }}>
                <div onClick={() => setReviewIdx(isOpen ? null : idx)}
                  style={{ padding:'12px 16px', cursor:'pointer', display:'flex',
                    alignItems:'flex-start', gap:'12px' }}>
                  <div style={{
                    width:'28px', height:'28px', borderRadius:'50%', flexShrink:0,
                    background: isCorrect ? '#22c55e' : selected ? '#ef4444' : '#f59e0b',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    fontSize:'11px', fontWeight:'800', color:'white',
                  }}>
                    {idx+1}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <p style={{ margin:0, fontSize:'13px', color:'white',
                      lineHeight:'1.5', marginBottom:'4px' }}>
                      {resp.question_text}
                    </p>
                    <div style={{ display:'flex', gap:'12px', fontSize:'11px' }}>
                      <span style={{ color: isCorrect ? '#22c55e' : '#ef4444' }}>
                        Your: {selected || 'Not answered'}
                      </span>
                      <span style={{ color:'#22c55e' }}>Correct: {correct_a}</span>
                    </div>
                  </div>
                  <span style={{ fontSize:'12px', color:'rgba(255,255,255,0.3)', flexShrink:0 }}>
                    {isOpen ? '▲' : '▼'}
                  </span>
                </div>
                {isOpen && (
                  <div style={{ padding:'0 16px 16px', borderTop:'1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ display:'flex', flexDirection:'column', gap:'6px', marginTop:'12px' }}>
                      {['A','B','C','D'].map(opt => {
                        const optText = resp[`option_${opt.toLowerCase()}`]
                        const isCorr  = opt === correct_a
                        const isSel   = opt === selected
                        return (
                          <div key={opt} style={{
                            padding:'8px 12px', borderRadius:'6px', fontSize:'12px',
                            display:'flex', alignItems:'center', gap:'8px',
                            background: isCorr ? 'rgba(34,197,94,0.1)' :
                              (isSel && !isCorr) ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.03)',
                            border: isCorr ? '1px solid rgba(34,197,94,0.3)' :
                              (isSel && !isCorr) ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(255,255,255,0.06)',
                          }}>
                            <span style={{
                              width:'20px', height:'20px', borderRadius:'50%',
                              background: isCorr ? '#22c55e' : (isSel && !isCorr) ? '#ef4444' : 'rgba(255,255,255,0.1)',
                              display:'flex', alignItems:'center', justifyContent:'center',
                              fontSize:'10px', fontWeight:'800', color:'white', flexShrink:0,
                            }}>{opt}</span>
                            <span style={{ color: isCorr ? '#22c55e' : (isSel && !isCorr) ? '#ef4444' : 'rgba(255,255,255,0.6)' }}>
                              {optText}
                            </span>
                            {isCorr && <span style={{ marginLeft:'auto', fontSize:'10px', color:'#22c55e', fontWeight:'bold' }}>✓</span>}
                            {isSel && !isCorr && <span style={{ marginLeft:'auto', fontSize:'10px', color:'#ef4444', fontWeight:'bold' }}>✗</span>}
                          </div>
                        )
                      })}
                    </div>
                    {resp.explanation && (
                      <div style={{ marginTop:'10px', padding:'10px 12px',
                        background:'rgba(124,58,237,0.1)', borderRadius:'6px',
                        border:'1px solid rgba(124,58,237,0.2)', fontSize:'12px',
                        color:'rgba(255,255,255,0.6)', lineHeight:'1.6' }}>
                        💡 {resp.explanation}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}