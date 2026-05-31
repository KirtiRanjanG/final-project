
// import { useState, useEffect, useRef, useCallback } from 'react'
// import { startTest, saveAnswer, submitTest, pingServer } from '../../api/exams'
// import { useParams, useNavigate } from 'react-router-dom'
// import { useAuth } from '../../context/AuthContext'

// const STATUS_COLORS = {
//   not_visited:       { bg:'#f0f0f0', text:'#666',   label:'Not Visited'                  },
//   not_answered:      { bg:'#FF4444', text:'white',  label:'Not Answered'                 },
//   answered:          { bg:'#00AA00', text:'white',  label:'Answered'                     },
//   marked_for_review: { bg:'#9333EA', text:'white',  label:'Marked for Review'            },
//   answered_marked:   { bg:'#9333EA', text:'white',  label:'Answered & Marked for Review' },
// }

// export default function TestInterface() {
//   const { id }   = useParams()
//   const { user } = useAuth()
//   const navigate = useNavigate()

//   const [test,        setTest]        = useState(null)
//   const [attemptId,   setAttemptId]   = useState(null)
//   const [currentIdx,  setCurrentIdx]  = useState(0)
//   const [responses,   setResponses]   = useState({})
//   const [timeLeft,    setTimeLeft]    = useState(0)
//   const [tabSwitches, setTabSwitches] = useState(0)
//   const [loading,     setLoading]     = useState(true)
//   const [submitting,  setSubmitting]  = useState(false)
//   const [showConfirm, setShowConfirm] = useState(false)
//   const [started,     setStarted]     = useState(false)
//   const [panelOpen,   setPanelOpen]   = useState(true)

//   const tabRef        = useRef(0)
//   const timerRef      = useRef(null)
//   const saveRef       = useRef(null)
//   const attemptIdRef  = useRef(null)
//   const testRef       = useRef(null)
//   const responsesRef  = useRef({})
//   const currentIdxRef = useRef(0)
//   const submittingRef = useRef(false)

//   // ── REF GUARD — prevents double API call from React StrictMode ──
//   const startedRef = useRef(false)

//   // ── Start test ──
//   useEffect(() => {
//     // Guard: if already called once, skip
//     if (startedRef.current) return
//     startedRef.current = true

//     startTest(id)
//       .then(res => {
//         const { attempt_id, test: testData } = res.data
//         setAttemptId(attempt_id)
//         attemptIdRef.current = attempt_id
//         setTest(testData)
//         testRef.current = testData
//         setTimeLeft(testData.duration_minutes * 60)
//         const init = {}
//         testData.questions.forEach(q => {
//           init[q.id] = { selected:'', status:'not_visited' }
//         })
//         setResponses(init)
//         responsesRef.current = init
//         setLoading(false)
//         setStarted(true)
//       })
//       .catch(err => {
//         const msg = err.response?.data?.error || 'Failed to start test.'
//         // Show clean message
//         if (
//           msg.includes('already completed') ||
//           msg.includes('already attempted') ||
//           msg.includes('duplicate') ||
//           msg.includes('No second attempt')
//         ) {
//           alert('You have already attempted this test. No second attempts allowed.')
//         } else {
//           alert(msg)
//         }
//         navigate('/student/dashboard')
//       })
//   }, [id])

//   // ── Timer ──
//   useEffect(() => {
//     if (!started || timeLeft <= 0) return
//     timerRef.current = setInterval(() => {
//       setTimeLeft(prev => {
//         if (prev <= 1) {
//           clearInterval(timerRef.current)
//           handleSubmit(true)
//           return 0
//         }
//         return prev - 1
//       })
//     }, 1000)
//     return () => clearInterval(timerRef.current)
//   }, [started])

//   // ── Block copy/paste ──
//   useEffect(() => {
//     if (!started) return
//     const block = (e) => e.preventDefault()
//     const blockKeys = (e) => {
//       if (e.ctrlKey && ['c','v','x','a','u'].includes(e.key.toLowerCase())) {
//         e.preventDefault()
//       }
//     }
//     document.addEventListener('copy',        block)
//     document.addEventListener('paste',       block)
//     document.addEventListener('cut',         block)
//     document.addEventListener('contextmenu', block)
//     document.addEventListener('keydown',     blockKeys)
//     return () => {
//       document.removeEventListener('copy',        block)
//       document.removeEventListener('paste',       block)
//       document.removeEventListener('cut',         block)
//       document.removeEventListener('contextmenu', block)
//       document.removeEventListener('keydown',     blockKeys)
//     }
//   }, [started])

//   // ── Block text selection ──
//   useEffect(() => {
//     if (!started) return
//     const style = document.createElement('style')
//     style.id = 'no-select-style'
//     style.textContent = '* { user-select: none !important; -webkit-user-select: none !important; }'
//     document.head.appendChild(style)
//     return () => document.getElementById('no-select-style')?.remove()
//   }, [started])

//   // ── Tab switch → auto submit ──
//   useEffect(() => {
//     if (!started) return

//     const handleVisibility = () => {
//       if (document.hidden) {
//         tabRef.current += 1
//         setTabSwitches(tabRef.current)
//         if (tabRef.current >= 3) {
//           handleSubmit(true)
//         } else {
//           alert(
//             `⚠️ WARNING: Tab switch detected! (${tabRef.current}/3)\n\n` +
//             `Your test will be AUTO-SUBMITTED on the 3rd switch.\n` +
//             `Please stay on this page.`
//           )
//         }
//       }
//     }

//     const handleBeforeUnload = (e) => {
//       e.preventDefault()
//       e.returnValue = 'Your test will be submitted if you leave this page!'
//       return e.returnValue
//     }

//     document.addEventListener('visibilitychange', handleVisibility)
//     window.addEventListener('beforeunload', handleBeforeUnload)
//     return () => {
//       document.removeEventListener('visibilitychange', handleVisibility)
//       window.removeEventListener('beforeunload', handleBeforeUnload)
//     }
//   }, [started])

//   // ── Auto save every 15s ──
//   useEffect(() => {
//     if (!started || !attemptId) return
//     saveRef.current = setInterval(() => {
//       const q = testRef.current?.questions[currentIdxRef.current]
//       if (q) {
//         const resp = responsesRef.current[q.id]
//         saveAnswer(attemptIdRef.current, {
//           question_id:     q.id,
//           selected_option: resp?.selected || '',
//           status:          resp?.status || 'not_visited',
//           tab_switches:    tabRef.current,
//         }).catch(() => {})
//       }
//     }, 15000)
//     return () => clearInterval(saveRef.current)
//   }, [started, attemptId])

//   const formatTime = (secs) => {
//     const h = Math.floor(secs/3600)
//     const m = Math.floor((secs%3600)/60)
//     const s = secs%60
//     return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
//   }

//   const currentQuestion = test?.questions[currentIdx]

//   const handleOptionSelect = (opt) => {
//     if (!currentQuestion) return
//     const updated = {
//       ...responses,
//       [currentQuestion.id]: { selected: opt, status: 'answered' }
//     }
//     setResponses(updated)
//     responsesRef.current = updated
//   }

//   const handleSaveNext = async () => {
//     if (!currentQuestion) return
//     const resp = responses[currentQuestion.id]
//     const newStatus = resp?.selected ? 'answered' : 'not_answered'
//     const updated = {
//       ...responses,
//       [currentQuestion.id]: { ...resp, status: newStatus }
//     }
//     setResponses(updated)
//     responsesRef.current = updated
//     try {
//       await saveAnswer(attemptId, {
//         question_id:     currentQuestion.id,
//         selected_option: resp?.selected || '',
//         status:          newStatus,
//         tab_switches:    tabRef.current,
//       })
//     } catch {}
//     if (currentIdx < test.questions.length - 1) goToQuestion(currentIdx + 1)
//   }

//   const handleClear = () => {
//     if (!currentQuestion) return
//     const updated = {
//       ...responses,
//       [currentQuestion.id]: { selected:'', status:'not_answered' }
//     }
//     setResponses(updated)
//     responsesRef.current = updated
//   }

//   const handleMarkReview = async (saveAndMark = false) => {
//     if (!currentQuestion) return
//     const resp = responses[currentQuestion.id]
//     const newStatus = (saveAndMark && resp?.selected)
//       ? 'answered_marked' : 'marked_for_review'
//     const updated = {
//       ...responses,
//       [currentQuestion.id]: { ...resp, status: newStatus }
//     }
//     setResponses(updated)
//     responsesRef.current = updated
//     try {
//       await saveAnswer(attemptId, {
//         question_id:     currentQuestion.id,
//         selected_option: resp?.selected || '',
//         status:          newStatus,
//         tab_switches:    tabRef.current,
//       })
//     } catch {}
//     if (currentIdx < test.questions.length - 1) goToQuestion(currentIdx + 1)
//   }

//   const goToQuestion = (idx) => {
//     currentIdxRef.current = idx
//     setCurrentIdx(idx)
//     const q = test.questions[idx]
//     if (responses[q.id]?.status === 'not_visited') {
//       const updated = {
//         ...responsesRef.current,
//         [q.id]: { selected:'', status:'not_answered' }
//       }
//       setResponses(updated)
//       responsesRef.current = updated
//     }
//   }

//   const handleSubmit = useCallback(async (auto = false) => {
//     if (submittingRef.current) return
//     submittingRef.current = true
//     setSubmitting(true)
//     clearInterval(timerRef.current)
//     clearInterval(saveRef.current)

//     // Save current question first
//     const q = testRef.current?.questions[currentIdxRef.current]
//     if (q && attemptIdRef.current) {
//       const resp = responsesRef.current[q.id]
//       try {
//         await saveAnswer(attemptIdRef.current, {
//           question_id:     q.id,
//           selected_option: resp?.selected || '',
//           status:          resp?.selected ? 'answered' : 'not_answered',
//           tab_switches:    tabRef.current,
//         })
//       } catch {}
//     }

//     try {
//       await submitTest(attemptIdRef.current, {
//         auto_submit:  auto,
//         tab_switches: tabRef.current,
//       })
//       navigate(`/student/result/${attemptIdRef.current}`)
//     } catch {
//       alert('Submission failed. Please try again.')
//       submittingRef.current = false
//       setSubmitting(false)
//     }
//   }, [navigate])

//   const counts = {
//     not_visited:0, not_answered:0, answered:0,
//     marked_for_review:0, answered_marked:0
//   }
//   Object.values(responses).forEach(r => {
//     if (r?.status && counts[r.status] !== undefined) counts[r.status]++
//   })

//   if (loading) return (
//     <div style={{ minHeight:'100vh', background:'#f5f5f5', display:'flex',
//       alignItems:'center', justifyContent:'center', fontFamily:'Arial' }}>
//       <div style={{ textAlign:'center' }}>
//         <div style={{ fontSize:'32px', marginBottom:'12px' }}>⏳</div>
//         <p style={{ fontSize:'16px', color:'#333' }}>Loading test, please wait...</p>
//       </div>
//     </div>
//   )

//   if (!test) return null

//   return (
//     <div style={{ minHeight:'100vh', background:'#f0f0f0',
//       fontFamily:'Arial,Helvetica,sans-serif', fontSize:'14px',
//       userSelect:'none', WebkitUserSelect:'none' }}>

//       {/* ── NTA HEADER ── */}
//       <div style={{ background:'#1a3a6b', padding:'8px 16px',
//         display:'flex', alignItems:'center', justifyContent:'space-between' }}>
//         <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
//           <div style={{ width:'32px', height:'32px', background:'#fbbf24',
//             borderRadius:'6px', display:'flex', alignItems:'center',
//             justifyContent:'center', fontWeight:'bold', fontSize:'14px' }}>
//             CBT
//           </div>
//           <span style={{ color:'white', fontWeight:'bold', fontSize:'15px' }}>
//             AI-CBT Platform
//           </span>
//         </div>
//         <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
//           <span style={{ color:'rgba(255,255,255,0.6)', fontSize:'12px' }}>
//             Tab Switches: {tabSwitches}/3
//           </span>
//         </div>
//       </div>

//       {/* ── CANDIDATE INFO BAR ── */}
//       <div style={{ background:'white', borderBottom:'2px solid #ddd',
//         padding:'10px 20px', display:'flex', alignItems:'center', gap:'16px' }}>
//         <div style={{ width:'56px', height:'68px', background:'#e0e0e0',
//           border:'1px solid #bbb', display:'flex', alignItems:'center',
//           justifyContent:'center', flexShrink:0, overflow:'hidden' }}>
//           {user?.profile_picture ? (
//             <img src={`http://localhost:8000${user.profile_picture}`}
//               style={{ width:'100%', height:'100%', objectFit:'cover' }} alt="photo"/>
//           ) : (
//             <svg width="32" height="32" viewBox="0 0 24 24" fill="#888">
//               <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
//             </svg>
//           )}
//         </div>

//         <div style={{ flex:1 }}>
//           <table style={{ borderCollapse:'collapse', fontSize:'13px' }}>
//             <tbody>
//               <tr>
//                 <td style={{ paddingRight:'8px', color:'#555', paddingBottom:'3px' }}>
//                   Candidate Name
//                 </td>
//                 <td style={{ color:'#d97706', fontWeight:'bold', paddingBottom:'3px' }}>
//                   : {user?.first_name} {user?.last_name}
//                 </td>
//                 <td style={{ paddingLeft:'24px', paddingRight:'8px', color:'#555' }}>
//                   Roll Number
//                 </td>
//                 <td style={{ color:'#d97706', fontWeight:'bold' }}>
//                   : {user?.student_profile?.roll_number}
//                 </td>
//               </tr>
//               <tr>
//                 <td style={{ color:'#555', paddingBottom:'3px' }}>Exam Name</td>
//                 <td style={{ color:'#d97706', fontWeight:'bold', paddingBottom:'3px' }}>
//                   : {test.title}
//                 </td>
//                 <td style={{ paddingLeft:'24px', color:'#555' }}>Department</td>
//                 <td style={{ color:'#d97706', fontWeight:'bold' }}>
//                   : {user?.student_profile?.department}
//                 </td>
//               </tr>
//               <tr>
//                 <td style={{ color:'#555' }}>Remaining Time</td>
//                 <td>
//                   <span style={{
//                     background: timeLeft < 300
//                       ? '#FF4444' : timeLeft < 600 ? '#FF8800' : '#0066CC',
//                     color:'white', padding:'2px 10px', borderRadius:'3px',
//                     fontWeight:'bold', fontSize:'15px', fontFamily:'monospace',
//                   }}>
//                     : {formatTime(timeLeft)}
//                   </span>
//                 </td>
//                 <td style={{ paddingLeft:'24px', color:'#555' }}>Total Questions</td>
//                 <td style={{ fontWeight:'bold', color:'#333' }}>
//                   : {test.questions.length}
//                 </td>
//               </tr>
//             </tbody>
//           </table>
//         </div>
//       </div>

//       {/* ── MAIN ── */}
//       <div style={{ display:'flex', height:'calc(100vh - 148px)' }}>

//         {/* ── LEFT: Question Panel ── */}
//         <div style={{ flex:1, overflow:'auto', padding:'16px',
//           borderRight:'1px solid #ccc', background:'white' }}>

//           <div style={{ display:'flex', alignItems:'center',
//             justifyContent:'space-between', marginBottom:'12px' }}>
//             <h3 style={{ margin:0, fontSize:'16px', fontWeight:'bold', color:'#333' }}>
//               Question {currentIdx + 1}:
//             </h3>
//             <div style={{ display:'flex', gap:'8px', alignItems:'center' }}>
//               <span style={{ fontSize:'12px', color:'#666' }}>
//                 {currentIdx + 1} / {test.questions.length}
//               </span>
//               <span style={{
//                 background: STATUS_COLORS[responses[currentQuestion?.id]?.status || 'not_visited']?.bg,
//                 color:      STATUS_COLORS[responses[currentQuestion?.id]?.status || 'not_visited']?.text,
//                 fontSize:'10px', fontWeight:'bold', padding:'2px 8px', borderRadius:'3px',
//               }}>
//                 {STATUS_COLORS[responses[currentQuestion?.id]?.status || 'not_visited']?.label}
//               </span>
//             </div>
//           </div>

//           <hr style={{ border:'none', borderTop:'2px solid #ddd', marginBottom:'16px' }}/>

//           {/* Question text */}
//           <div style={{ fontSize:'15px', lineHeight:'1.7', color:'#222',
//             marginBottom:'24px', padding:'0 4px' }}>
//             {currentQuestion?.question_text}
//           </div>

//           {/* Options */}
//           <div style={{ display:'flex', flexDirection:'column', gap:'10px', marginBottom:'28px' }}>
//             {['A','B','C','D'].map(opt => {
//               const optText  = currentQuestion?.[`option_${opt.toLowerCase()}`]
//               const selected = responses[currentQuestion?.id]?.selected === opt
//               return (
//                 <div key={opt}
//                   onClick={() => handleOptionSelect(opt)}
//                   style={{
//                     display:'flex', alignItems:'flex-start', gap:'10px',
//                     padding:'10px 14px', borderRadius:'4px', cursor:'pointer',
//                     border: selected ? '2px solid #0066CC' : '1px solid #ccc',
//                     background: selected ? '#e8f0fe' : 'white',
//                     transition:'all .15s',
//                   }}>
//                   <div style={{
//                     width:'20px', height:'20px', borderRadius:'50%',
//                     border: selected ? '2px solid #0066CC' : '2px solid #aaa',
//                     background: selected ? '#0066CC' : 'white',
//                     display:'flex', alignItems:'center', justifyContent:'center',
//                     flexShrink:0, marginTop:'1px',
//                   }}>
//                     {selected && (
//                       <div style={{ width:'8px', height:'8px',
//                         borderRadius:'50%', background:'white' }}/>
//                     )}
//                   </div>
//                   <div style={{ flex:1, fontSize:'14px', lineHeight:'1.5', color:'#222' }}>
//                     <strong style={{ color:'#0066CC' }}>({opt})</strong> {optText}
//                   </div>
//                 </div>
//               )
//             })}
//           </div>

//           {/* Action buttons */}
//           <div style={{ borderTop:'1px solid #ddd', paddingTop:'14px' }}>
//             <div style={{ display:'flex', gap:'8px', marginBottom:'10px', flexWrap:'wrap' }}>
//               <button onClick={handleSaveNext}
//                 style={{ background:'#006600', color:'white', border:'none',
//                   padding:'8px 16px', fontWeight:'bold', cursor:'pointer',
//                   fontSize:'13px', borderRadius:'3px' }}>
//                 SAVE &amp; NEXT
//               </button>
//               <button onClick={handleClear}
//                 style={{ background:'#f0f0f0', color:'#333', border:'1px solid #aaa',
//                   padding:'8px 16px', fontWeight:'bold', cursor:'pointer',
//                   fontSize:'13px', borderRadius:'3px' }}>
//                 CLEAR
//               </button>
//               <button onClick={() => handleMarkReview(true)}
//                 style={{ background:'#8B4513', color:'white', border:'none',
//                   padding:'8px 16px', fontWeight:'bold', cursor:'pointer',
//                   fontSize:'13px', borderRadius:'3px' }}>
//                 SAVE &amp; MARK FOR REVIEW
//               </button>
//               <button onClick={() => handleMarkReview(false)}
//                 style={{ background:'#9333EA', color:'white', border:'none',
//                   padding:'8px 16px', fontWeight:'bold', cursor:'pointer',
//                   fontSize:'13px', borderRadius:'3px' }}>
//                 MARK FOR REVIEW &amp; NEXT
//               </button>
//             </div>

//             <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
//               <div style={{ display:'flex', gap:'8px' }}>
//                 <button
//                   onClick={() => currentIdx > 0 && goToQuestion(currentIdx - 1)}
//                   disabled={currentIdx === 0}
//                   style={{ background:'white', border:'1px solid #aaa',
//                     padding:'6px 14px', cursor:'pointer', fontSize:'13px',
//                     borderRadius:'3px', opacity: currentIdx === 0 ? 0.5 : 1 }}>
//                   &lt;&lt; BACK
//                 </button>
//                 <button
//                   onClick={() => currentIdx < test.questions.length - 1 && goToQuestion(currentIdx + 1)}
//                   disabled={currentIdx === test.questions.length - 1}
//                   style={{ background:'white', border:'1px solid #aaa',
//                     padding:'6px 14px', cursor:'pointer', fontSize:'13px',
//                     borderRadius:'3px',
//                     opacity: currentIdx === test.questions.length - 1 ? 0.5 : 1 }}>
//                   NEXT &gt;&gt;
//                 </button>
//               </div>
//               <button onClick={() => setShowConfirm(true)}
//                 style={{ background:'#006600', color:'white', border:'none',
//                   padding:'8px 24px', fontWeight:'bold', cursor:'pointer',
//                   fontSize:'14px', borderRadius:'3px' }}>
//                 SUBMIT
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* ── RIGHT: Question Navigator ── */}
//         <div style={{ width: panelOpen ? '280px' : '36px', flexShrink:0,
//           background:'#f9f9f9', transition:'width .2s', overflow:'hidden',
//           position:'relative', borderLeft:'1px solid #ccc' }}>

//           <button onClick={() => setPanelOpen(p => !p)}
//             style={{ position:'absolute', left:0, top:'50%',
//               transform:'translateY(-50%)', background:'#555', color:'white',
//               border:'none', cursor:'pointer', width:'18px', height:'44px',
//               borderRadius:'0 4px 4px 0', fontSize:'10px', zIndex:10,
//               display:'flex', alignItems:'center', justifyContent:'center' }}>
//             {panelOpen ? '▶' : '◀'}
//           </button>

//           {panelOpen && (
//             <div style={{ padding:'10px 10px 10px 24px', height:'100%', overflow:'auto' }}>

//               {/* Legend */}
//               <div style={{ background:'white', border:'1px dashed #ccc',
//                 borderRadius:'4px', padding:'8px', marginBottom:'10px' }}>
//                 {[
//                   { status:'not_visited',      count: counts.not_visited       },
//                   { status:'not_answered',      count: counts.not_answered      },
//                   { status:'answered',          count: counts.answered          },
//                   { status:'marked_for_review', count: counts.marked_for_review },
//                   { status:'answered_marked',   count: counts.answered_marked   },
//                 ].map(item => (
//                   <div key={item.status}
//                     style={{ display:'flex', alignItems:'center',
//                       gap:'8px', marginBottom:'6px' }}>
//                     <div style={{
//                       width:'22px', height:'22px', borderRadius:'50%',
//                       background: STATUS_COLORS[item.status]?.bg,
//                       color:      STATUS_COLORS[item.status]?.text,
//                       display:'flex', alignItems:'center', justifyContent:'center',
//                       fontSize:'10px', fontWeight:'bold', flexShrink:0,
//                       border: item.status === 'not_visited' ? '1px solid #999' : 'none',
//                     }}>
//                       {item.count}
//                     </div>
//                     <span style={{ fontSize:'10px', color:'#555', lineHeight:'1.2' }}>
//                       {STATUS_COLORS[item.status]?.label}
//                     </span>
//                   </div>
//                 ))}
//               </div>

//               {/* Question number grid */}
//               <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'4px' }}>
//                 {test.questions.map((q, idx) => {
//                   const resp   = responses[q.id]
//                   const status = resp?.status || 'not_visited'
//                   const isCurr = idx === currentIdx
//                   return (
//                     <button key={q.id}
//                       onClick={() => goToQuestion(idx)}
//                       style={{
//                         width:'100%', aspectRatio:'1', borderRadius:'50%',
//                         background: STATUS_COLORS[status]?.bg,
//                         color:      STATUS_COLORS[status]?.text,
//                         border: isCurr
//                           ? '3px solid #0066CC'
//                           : status === 'not_visited' ? '1px solid #999' : 'none',
//                         cursor:'pointer', fontWeight:'bold', fontSize:'11px',
//                         display:'flex', alignItems:'center', justifyContent:'center',
//                         position:'relative',
//                       }}>
//                       {idx + 1}
//                       {status === 'answered_marked' && (
//                         <div style={{
//                           position:'absolute', bottom:'-2px', right:'-2px',
//                           width:'8px', height:'8px', borderRadius:'50%',
//                           background:'#22c55e', border:'1px solid white',
//                         }}/>
//                       )}
//                     </button>
//                   )
//                 })}
//               </div>

//               {/* Summary */}
//               <div style={{ marginTop:'10px', background:'white',
//                 border:'1px solid #ddd', borderRadius:'4px', padding:'8px',
//                 fontSize:'11px', color:'#555', lineHeight:'1.8' }}>
//                 <div style={{ fontWeight:'bold', marginBottom:'4px', color:'#333' }}>
//                   Summary
//                 </div>
//                 <div>Total: {test.questions.length}</div>
//                 <div style={{ color:'#00AA00' }}>
//                   Answered: {counts.answered + counts.answered_marked}
//                 </div>
//                 <div style={{ color:'#FF4444' }}>
//                   Not Answered: {counts.not_answered}
//                 </div>
//                 <div style={{ color:'#9333EA' }}>
//                   Marked: {counts.marked_for_review + counts.answered_marked}
//                 </div>
//                 <div style={{ color:'#999' }}>
//                   Not Visited: {counts.not_visited}
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* ── SUBMIT CONFIRM DIALOG ── */}
//       {showConfirm && (
//         <div style={{
//           position:'fixed', inset:0, background:'rgba(0,0,0,0.6)',
//           display:'flex', alignItems:'center', justifyContent:'center', zIndex:999
//         }}>
//           <div style={{ background:'white', borderRadius:'8px', padding:'28px',
//             maxWidth:'420px', width:'90%',
//             boxShadow:'0 20px 60px rgba(0,0,0,0.3)' }}>
//             <h3 style={{ margin:'0 0 12px', color:'#333', fontSize:'18px' }}>
//               Submit Test?
//             </h3>
//             <p style={{ color:'#555', fontSize:'13px', lineHeight:'1.6', margin:'0 0 16px' }}>
//               Are you sure you want to submit? You cannot change answers after submission.
//             </p>
//             <div style={{ background:'#f5f5f5', borderRadius:'6px',
//               padding:'12px', marginBottom:'20px', fontSize:'12px' }}>
//               <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'6px' }}>
//                 <div>Total: <strong>{test.questions.length}</strong></div>
//                 <div style={{ color:'#00AA00' }}>
//                   Answered: <strong>{counts.answered + counts.answered_marked}</strong>
//                 </div>
//                 <div style={{ color:'#FF4444' }}>
//                   Not Answered: <strong>{counts.not_answered}</strong>
//                 </div>
//                 <div style={{ color:'#999' }}>
//                   Not Visited: <strong>{counts.not_visited}</strong>
//                 </div>
//               </div>
//             </div>
//             <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end' }}>
//               <button onClick={() => setShowConfirm(false)}
//                 style={{ background:'white', border:'1px solid #ccc',
//                   padding:'8px 20px', borderRadius:'4px', cursor:'pointer',
//                   fontSize:'13px', color:'#333' }}>
//                 Cancel
//               </button>
//               <button
//                 onClick={() => { setShowConfirm(false); handleSubmit(false) }}
//                 disabled={submitting}
//                 style={{ background:'#006600', color:'white', border:'none',
//                   padding:'8px 24px', borderRadius:'4px', cursor:'pointer',
//                   fontSize:'13px', fontWeight:'bold',
//                   opacity: submitting ? 0.6 : 1 }}>
//                 {submitting ? 'Submitting...' : 'Yes, Submit'}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   )
// }












import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { startTest, saveAnswer, submitTest, pingServer } from '../../api/exams'

const STATUS_COLORS = {
  not_visited:       { bg:'#f0f0f0', text:'#666',   label:'Not Visited'                  },
  not_answered:      { bg:'#FF4444', text:'white',  label:'Not Answered'                 },
  answered:          { bg:'#00AA00', text:'white',  label:'Answered'                     },
  marked_for_review: { bg:'#9333EA', text:'white',  label:'Marked for Review'            },
  answered_marked:   { bg:'#9333EA', text:'white',  label:'Answered & Marked for Review' },
}

export default function TestInterface() {
  const { id }   = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [test,        setTest]        = useState(null)
  const [attemptId,   setAttemptId]   = useState(null)
  const [currentIdx,  setCurrentIdx]  = useState(0)
  const [responses,   setResponses]   = useState({})
  const [timeLeft,    setTimeLeft]    = useState(0)
  const [tabSwitches, setTabSwitches] = useState(0)
  const [loading,     setLoading]     = useState(true)
  const [submitting,  setSubmitting]  = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [started,     setStarted]     = useState(false)
  const [panelOpen,   setPanelOpen]   = useState(true)

  const tabRef        = useRef(0)
  const timerRef      = useRef(null)
  const saveRef       = useRef(null)
  const pingRef       = useRef(null)
  const attemptIdRef  = useRef(null)
  const testRef       = useRef(null)
  const responsesRef  = useRef({})
  const currentIdxRef = useRef(0)
  const submittingRef = useRef(false)

  // ── REF GUARD — prevents double API call from React StrictMode ──
  const startedRef = useRef(false)

  // ── Start test ──
  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true

    startTest(id)
      .then(res => {
        const { attempt_id, test: testData } = res.data
        setAttemptId(attempt_id)
        attemptIdRef.current = attempt_id
        setTest(testData)
        testRef.current = testData
        setTimeLeft(testData.duration_minutes * 60)
        const init = {}
        testData.questions.forEach(q => {
          init[q.id] = { selected:'', status:'not_visited' }
        })
        setResponses(init)
        responsesRef.current = init
        setLoading(false)
        setStarted(true)
      })
      .catch(err => {
        const msg = err.response?.data?.error || 'Failed to start test.'
        if (
          msg.includes('already completed') ||
          msg.includes('already attempted') ||
          msg.includes('duplicate') ||
          msg.includes('No second attempt')
        ) {
          alert('You have already attempted this test. No second attempts allowed.')
        } else {
          alert(msg)
        }
        navigate('/student/dashboard')
      })
  }, [id])

  // ── Timer ──
  useEffect(() => {
    if (!started || timeLeft <= 0) return
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current)
          handleSubmit(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [started])

  // ── Block copy/paste ──
  useEffect(() => {
    if (!started) return
    const block = (e) => e.preventDefault()
    const blockKeys = (e) => {
      if (e.ctrlKey && ['c','v','x','a','u'].includes(e.key.toLowerCase())) {
        e.preventDefault()
      }
    }
    document.addEventListener('copy',        block)
    document.addEventListener('paste',       block)
    document.addEventListener('cut',         block)
    document.addEventListener('contextmenu', block)
    document.addEventListener('keydown',     blockKeys)
    return () => {
      document.removeEventListener('copy',        block)
      document.removeEventListener('paste',       block)
      document.removeEventListener('cut',         block)
      document.removeEventListener('contextmenu', block)
      document.removeEventListener('keydown',     blockKeys)
    }
  }, [started])

  // ── Block text selection ──
  useEffect(() => {
    if (!started) return
    const style = document.createElement('style')
    style.id = 'no-select-style'
    style.textContent = '* { user-select: none !important; -webkit-user-select: none !important; }'
    document.head.appendChild(style)
    return () => document.getElementById('no-select-style')?.remove()
  }, [started])

  // ── Tab switch → auto submit ──
  useEffect(() => {
    if (!started) return

    const handleVisibility = () => {
      if (document.hidden) {
        tabRef.current += 1
        setTabSwitches(tabRef.current)
        if (tabRef.current >= 3) {
          handleSubmit(true)
        } else {
          alert(
            `⚠️ WARNING: Tab switch detected! (${tabRef.current}/3)\n\n` +
            `Your test will be AUTO-SUBMITTED on the 3rd switch.\n` +
            `Please stay on this page.`
          )
        }
      }
    }

    const handleBeforeUnload = (e) => {
      e.preventDefault()
      e.returnValue = 'Your test will be submitted if you leave this page!'
      return e.returnValue
    }

    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [started])

  // ── Auto save every 15s ──
  useEffect(() => {
    if (!started || !attemptId) return
    saveRef.current = setInterval(() => {
      const q = testRef.current?.questions[currentIdxRef.current]
      if (q) {
        const resp = responsesRef.current[q.id]
        saveAnswer(attemptIdRef.current, {
          question_id:     q.id,
          selected_option: resp?.selected || '',
          status:          resp?.status || 'not_visited',
          tab_switches:    tabRef.current,
        }).catch(() => {})
      }
    }, 15000)
    return () => clearInterval(saveRef.current)
  }, [started, attemptId])

  // ── Ping server every 10s (for live monitoring) ──
  useEffect(() => {
    if (!started || !attemptId) return
    pingRef.current = setInterval(() => {
      const answeredCount = Object.values(responsesRef.current)
        .filter(r => r?.status === 'answered' || r?.status === 'answered_marked').length

      pingServer(attemptIdRef.current, {
        current_question: currentIdxRef.current,
        answers_given:    answeredCount,
      }).catch(() => {})
    }, 10000)
    return () => clearInterval(pingRef.current)
  }, [started, attemptId])

  const formatTime = (secs) => {
    const h = Math.floor(secs / 3600)
    const m = Math.floor((secs % 3600) / 60)
    const s = secs % 60
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
  }

  const currentQuestion = test?.questions[currentIdx]

  const handleOptionSelect = (opt) => {
    if (!currentQuestion) return
    const updated = {
      ...responses,
      [currentQuestion.id]: { selected: opt, status: 'answered' }
    }
    setResponses(updated)
    responsesRef.current = updated
  }

  const handleSaveNext = async () => {
    if (!currentQuestion) return
    const resp      = responses[currentQuestion.id]
    const newStatus = resp?.selected ? 'answered' : 'not_answered'
    const updated   = {
      ...responses,
      [currentQuestion.id]: { ...resp, status: newStatus }
    }
    setResponses(updated)
    responsesRef.current = updated
    try {
      await saveAnswer(attemptId, {
        question_id:     currentQuestion.id,
        selected_option: resp?.selected || '',
        status:          newStatus,
        tab_switches:    tabRef.current,
      })
    } catch {}
    if (currentIdx < test.questions.length - 1) goToQuestion(currentIdx + 1)
  }

  const handleClear = () => {
    if (!currentQuestion) return
    const updated = {
      ...responses,
      [currentQuestion.id]: { selected:'', status:'not_answered' }
    }
    setResponses(updated)
    responsesRef.current = updated
  }

  const handleMarkReview = async (saveAndMark = false) => {
    if (!currentQuestion) return
    const resp      = responses[currentQuestion.id]
    const newStatus = (saveAndMark && resp?.selected) ? 'answered_marked' : 'marked_for_review'
    const updated   = {
      ...responses,
      [currentQuestion.id]: { ...resp, status: newStatus }
    }
    setResponses(updated)
    responsesRef.current = updated
    try {
      await saveAnswer(attemptId, {
        question_id:     currentQuestion.id,
        selected_option: resp?.selected || '',
        status:          newStatus,
        tab_switches:    tabRef.current,
      })
    } catch {}
    if (currentIdx < test.questions.length - 1) goToQuestion(currentIdx + 1)
  }

  const goToQuestion = (idx) => {
    currentIdxRef.current = idx
    setCurrentIdx(idx)
    const q = test.questions[idx]
    if (responses[q.id]?.status === 'not_visited') {
      const updated = {
        ...responsesRef.current,
        [q.id]: { selected:'', status:'not_answered' }
      }
      setResponses(updated)
      responsesRef.current = updated
    }
  }

  const handleSubmit = useCallback(async (auto = false) => {
    if (submittingRef.current) return
    submittingRef.current = true
    setSubmitting(true)

    // Stop all intervals
    clearInterval(timerRef.current)
    clearInterval(saveRef.current)
    clearInterval(pingRef.current)

    // Save current question first
    const q = testRef.current?.questions[currentIdxRef.current]
    if (q && attemptIdRef.current) {
      const resp = responsesRef.current[q.id]
      try {
        await saveAnswer(attemptIdRef.current, {
          question_id:     q.id,
          selected_option: resp?.selected || '',
          status:          resp?.selected ? 'answered' : 'not_answered',
          tab_switches:    tabRef.current,
        })
      } catch {}
    }

    try {
      await submitTest(attemptIdRef.current, {
        auto_submit:  auto,
        tab_switches: tabRef.current,
      })
      navigate(`/student/result/${attemptIdRef.current}`)
    } catch {
      alert('Submission failed. Please try again.')
      submittingRef.current = false
      setSubmitting(false)
    }
  }, [navigate])

  const counts = {
    not_visited:0, not_answered:0, answered:0,
    marked_for_review:0, answered_marked:0,
  }
  Object.values(responses).forEach(r => {
    if (r?.status && counts[r.status] !== undefined) counts[r.status]++
  })

  if (loading) return (
    <div style={{ minHeight:'100vh', background:'#f5f5f5', display:'flex',
      alignItems:'center', justifyContent:'center', fontFamily:'Arial' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ fontSize:'32px', marginBottom:'12px' }}>⏳</div>
        <p style={{ fontSize:'16px', color:'#333' }}>Loading test, please wait...</p>
      </div>
    </div>
  )

  if (!test) return null

  return (
    <div style={{ minHeight:'100vh', background:'#f0f0f0',
      fontFamily:'Arial,Helvetica,sans-serif', fontSize:'14px',
      userSelect:'none', WebkitUserSelect:'none' }}>

      {/* ── NTA HEADER ── */}
      <div style={{ background:'#1a3a6b', padding:'8px 16px',
        display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          <div style={{ width:'32px', height:'32px', background:'#fbbf24',
            borderRadius:'6px', display:'flex', alignItems:'center',
            justifyContent:'center', fontWeight:'bold', fontSize:'14px' }}>
            CBT
          </div>
          <span style={{ color:'white', fontWeight:'bold', fontSize:'15px' }}>
            AI-CBT Platform
          </span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
          <span style={{ color:'rgba(255,255,255,0.6)', fontSize:'12px' }}>
            Tab Switches: {tabSwitches}/3
          </span>
        </div>
      </div>

      {/* ── CANDIDATE INFO BAR ── */}
      <div style={{ background:'white', borderBottom:'2px solid #ddd',
        padding:'10px 20px', display:'flex', alignItems:'center', gap:'16px' }}>
        <div style={{ width:'56px', height:'68px', background:'#e0e0e0',
          border:'1px solid #bbb', display:'flex', alignItems:'center',
          justifyContent:'center', flexShrink:0, overflow:'hidden' }}>
          {user?.profile_picture ? (
            <img src={`http://localhost:8000${user.profile_picture}`}
              style={{ width:'100%', height:'100%', objectFit:'cover' }} alt="photo"/>
          ) : (
            <svg width="32" height="32" viewBox="0 0 24 24" fill="#888">
              <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
            </svg>
          )}
        </div>

        <div style={{ flex:1 }}>
          <table style={{ borderCollapse:'collapse', fontSize:'13px' }}>
            <tbody>
              <tr>
                <td style={{ paddingRight:'8px', color:'#555', paddingBottom:'3px' }}>
                  Candidate Name
                </td>
                <td style={{ color:'#d97706', fontWeight:'bold', paddingBottom:'3px' }}>
                  : {user?.first_name} {user?.last_name}
                </td>
                <td style={{ paddingLeft:'24px', paddingRight:'8px', color:'#555' }}>
                  Roll Number
                </td>
                <td style={{ color:'#d97706', fontWeight:'bold' }}>
                  : {user?.student_profile?.roll_number}
                </td>
              </tr>
              <tr>
                <td style={{ color:'#555', paddingBottom:'3px' }}>Exam Name</td>
                <td style={{ color:'#d97706', fontWeight:'bold', paddingBottom:'3px' }}>
                  : {test.title}
                </td>
                <td style={{ paddingLeft:'24px', color:'#555' }}>Department</td>
                <td style={{ color:'#d97706', fontWeight:'bold' }}>
                  : {user?.student_profile?.department}
                </td>
              </tr>
              <tr>
                <td style={{ color:'#555' }}>Remaining Time</td>
                <td>
                  <span style={{
                    background: timeLeft < 300 ? '#FF4444' : timeLeft < 600 ? '#FF8800' : '#0066CC',
                    color:'white', padding:'2px 10px', borderRadius:'3px',
                    fontWeight:'bold', fontSize:'15px', fontFamily:'monospace',
                  }}>
                    : {formatTime(timeLeft)}
                  </span>
                </td>
                <td style={{ paddingLeft:'24px', color:'#555' }}>Total Questions</td>
                <td style={{ fontWeight:'bold', color:'#333' }}>
                  : {test.questions.length}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ── MAIN ── */}
      <div style={{ display:'flex', height:'calc(100vh - 148px)' }}>

        {/* ── LEFT: Question Panel ── */}
        <div style={{ flex:1, overflow:'auto', padding:'16px',
          borderRight:'1px solid #ccc', background:'white' }}>

          <div style={{ display:'flex', alignItems:'center',
            justifyContent:'space-between', marginBottom:'12px' }}>
            <h3 style={{ margin:0, fontSize:'16px', fontWeight:'bold', color:'#333' }}>
              Question {currentIdx + 1}:
            </h3>
            <div style={{ display:'flex', gap:'8px', alignItems:'center' }}>
              <span style={{ fontSize:'12px', color:'#666' }}>
                {currentIdx + 1} / {test.questions.length}
              </span>
              <span style={{
                background: STATUS_COLORS[responses[currentQuestion?.id]?.status || 'not_visited']?.bg,
                color:      STATUS_COLORS[responses[currentQuestion?.id]?.status || 'not_visited']?.text,
                fontSize:'10px', fontWeight:'bold', padding:'2px 8px', borderRadius:'3px',
              }}>
                {STATUS_COLORS[responses[currentQuestion?.id]?.status || 'not_visited']?.label}
              </span>
            </div>
          </div>

          <hr style={{ border:'none', borderTop:'2px solid #ddd', marginBottom:'16px' }}/>

          <div style={{ fontSize:'15px', lineHeight:'1.7', color:'#222',
            marginBottom:'24px', padding:'0 4px' }}>
            {currentQuestion?.question_text}
          </div>

          {/* Options */}
          <div style={{ display:'flex', flexDirection:'column', gap:'10px', marginBottom:'28px' }}>
            {['A','B','C','D'].map(opt => {
              const optText  = currentQuestion?.[`option_${opt.toLowerCase()}`]
              const selected = responses[currentQuestion?.id]?.selected === opt
              return (
                <div key={opt} onClick={() => handleOptionSelect(opt)}
                  style={{
                    display:'flex', alignItems:'flex-start', gap:'10px',
                    padding:'10px 14px', borderRadius:'4px', cursor:'pointer',
                    border: selected ? '2px solid #0066CC' : '1px solid #ccc',
                    background: selected ? '#e8f0fe' : 'white',
                    transition:'all .15s',
                  }}>
                  <div style={{
                    width:'20px', height:'20px', borderRadius:'50%',
                    border: selected ? '2px solid #0066CC' : '2px solid #aaa',
                    background: selected ? '#0066CC' : 'white',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    flexShrink:0, marginTop:'1px',
                  }}>
                    {selected && (
                      <div style={{ width:'8px', height:'8px',
                        borderRadius:'50%', background:'white' }}/>
                    )}
                  </div>
                  <div style={{ flex:1, fontSize:'14px', lineHeight:'1.5', color:'#222' }}>
                    <strong style={{ color:'#0066CC' }}>({opt})</strong> {optText}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Action buttons */}
          <div style={{ borderTop:'1px solid #ddd', paddingTop:'14px' }}>
            <div style={{ display:'flex', gap:'8px', marginBottom:'10px', flexWrap:'wrap' }}>
              <button onClick={handleSaveNext}
                style={{ background:'#006600', color:'white', border:'none',
                  padding:'8px 16px', fontWeight:'bold', cursor:'pointer',
                  fontSize:'13px', borderRadius:'3px' }}>
                SAVE &amp; NEXT
              </button>
              <button onClick={handleClear}
                style={{ background:'#f0f0f0', color:'#333', border:'1px solid #aaa',
                  padding:'8px 16px', fontWeight:'bold', cursor:'pointer',
                  fontSize:'13px', borderRadius:'3px' }}>
                CLEAR
              </button>
              <button onClick={() => handleMarkReview(true)}
                style={{ background:'#8B4513', color:'white', border:'none',
                  padding:'8px 16px', fontWeight:'bold', cursor:'pointer',
                  fontSize:'13px', borderRadius:'3px' }}>
                SAVE &amp; MARK FOR REVIEW
              </button>
              <button onClick={() => handleMarkReview(false)}
                style={{ background:'#9333EA', color:'white', border:'none',
                  padding:'8px 16px', fontWeight:'bold', cursor:'pointer',
                  fontSize:'13px', borderRadius:'3px' }}>
                MARK FOR REVIEW &amp; NEXT
              </button>
            </div>

            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div style={{ display:'flex', gap:'8px' }}>
                <button
                  onClick={() => currentIdx > 0 && goToQuestion(currentIdx - 1)}
                  disabled={currentIdx === 0}
                  style={{ background:'white', border:'1px solid #aaa',
                    padding:'6px 14px', cursor:'pointer', fontSize:'13px',
                    borderRadius:'3px', opacity: currentIdx === 0 ? 0.5 : 1 }}>
                  &lt;&lt; BACK
                </button>
                <button
                  onClick={() => currentIdx < test.questions.length - 1 && goToQuestion(currentIdx + 1)}
                  disabled={currentIdx === test.questions.length - 1}
                  style={{ background:'white', border:'1px solid #aaa',
                    padding:'6px 14px', cursor:'pointer', fontSize:'13px',
                    borderRadius:'3px',
                    opacity: currentIdx === test.questions.length - 1 ? 0.5 : 1 }}>
                  NEXT &gt;&gt;
                </button>
              </div>
              <button onClick={() => setShowConfirm(true)}
                style={{ background:'#006600', color:'white', border:'none',
                  padding:'8px 24px', fontWeight:'bold', cursor:'pointer',
                  fontSize:'14px', borderRadius:'3px' }}>
                SUBMIT
              </button>
            </div>
          </div>
        </div>

        {/* ── RIGHT: Question Navigator ── */}
        <div style={{ width: panelOpen ? '280px' : '36px', flexShrink:0,
          background:'#f9f9f9', transition:'width .2s', overflow:'hidden',
          position:'relative', borderLeft:'1px solid #ccc' }}>

          <button onClick={() => setPanelOpen(p => !p)}
            style={{ position:'absolute', left:0, top:'50%',
              transform:'translateY(-50%)', background:'#555', color:'white',
              border:'none', cursor:'pointer', width:'18px', height:'44px',
              borderRadius:'0 4px 4px 0', fontSize:'10px', zIndex:10,
              display:'flex', alignItems:'center', justifyContent:'center' }}>
            {panelOpen ? '▶' : '◀'}
          </button>

          {panelOpen && (
            <div style={{ padding:'10px 10px 10px 24px', height:'100%', overflow:'auto' }}>

              {/* Legend */}
              <div style={{ background:'white', border:'1px dashed #ccc',
                borderRadius:'4px', padding:'8px', marginBottom:'10px' }}>
                {[
                  { status:'not_visited',      count: counts.not_visited       },
                  { status:'not_answered',      count: counts.not_answered      },
                  { status:'answered',          count: counts.answered          },
                  { status:'marked_for_review', count: counts.marked_for_review },
                  { status:'answered_marked',   count: counts.answered_marked   },
                ].map(item => (
                  <div key={item.status}
                    style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'6px' }}>
                    <div style={{
                      width:'22px', height:'22px', borderRadius:'50%',
                      background: STATUS_COLORS[item.status]?.bg,
                      color:      STATUS_COLORS[item.status]?.text,
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontSize:'10px', fontWeight:'bold', flexShrink:0,
                      border: item.status === 'not_visited' ? '1px solid #999' : 'none',
                    }}>
                      {item.count}
                    </div>
                    <span style={{ fontSize:'10px', color:'#555', lineHeight:'1.2' }}>
                      {STATUS_COLORS[item.status]?.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Question grid */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'4px' }}>
                {test.questions.map((q, idx) => {
                  const resp   = responses[q.id]
                  const status = resp?.status || 'not_visited'
                  const isCurr = idx === currentIdx
                  return (
                    <button key={q.id} onClick={() => goToQuestion(idx)}
                      style={{
                        width:'100%', aspectRatio:'1', borderRadius:'50%',
                        background: STATUS_COLORS[status]?.bg,
                        color:      STATUS_COLORS[status]?.text,
                        border: isCurr
                          ? '3px solid #0066CC'
                          : status === 'not_visited' ? '1px solid #999' : 'none',
                        cursor:'pointer', fontWeight:'bold', fontSize:'11px',
                        display:'flex', alignItems:'center', justifyContent:'center',
                        position:'relative',
                      }}>
                      {idx + 1}
                      {status === 'answered_marked' && (
                        <div style={{
                          position:'absolute', bottom:'-2px', right:'-2px',
                          width:'8px', height:'8px', borderRadius:'50%',
                          background:'#22c55e', border:'1px solid white',
                        }}/>
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Summary */}
              <div style={{ marginTop:'10px', background:'white',
                border:'1px solid #ddd', borderRadius:'4px', padding:'8px',
                fontSize:'11px', color:'#555', lineHeight:'1.8' }}>
                <div style={{ fontWeight:'bold', marginBottom:'4px', color:'#333' }}>
                  Summary
                </div>
                <div>Total: {test.questions.length}</div>
                <div style={{ color:'#00AA00' }}>
                  Answered: {counts.answered + counts.answered_marked}
                </div>
                <div style={{ color:'#FF4444' }}>
                  Not Answered: {counts.not_answered}
                </div>
                <div style={{ color:'#9333EA' }}>
                  Marked: {counts.marked_for_review + counts.answered_marked}
                </div>
                <div style={{ color:'#999' }}>
                  Not Visited: {counts.not_visited}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── SUBMIT CONFIRM ── */}
      {showConfirm && (
        <div style={{
          position:'fixed', inset:0, background:'rgba(0,0,0,0.6)',
          display:'flex', alignItems:'center', justifyContent:'center', zIndex:999
        }}>
          <div style={{ background:'white', borderRadius:'8px', padding:'28px',
            maxWidth:'420px', width:'90%', boxShadow:'0 20px 60px rgba(0,0,0,0.3)' }}>
            <h3 style={{ margin:'0 0 12px', color:'#333', fontSize:'18px' }}>
              Submit Test?
            </h3>
            <p style={{ color:'#555', fontSize:'13px', lineHeight:'1.6', margin:'0 0 16px' }}>
              Are you sure you want to submit? You cannot change answers after submission.
            </p>
            <div style={{ background:'#f5f5f5', borderRadius:'6px',
              padding:'12px', marginBottom:'20px', fontSize:'12px' }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'6px' }}>
                <div>Total: <strong>{test.questions.length}</strong></div>
                <div style={{ color:'#00AA00' }}>
                  Answered: <strong>{counts.answered + counts.answered_marked}</strong>
                </div>
                <div style={{ color:'#FF4444' }}>
                  Not Answered: <strong>{counts.not_answered}</strong>
                </div>
                <div style={{ color:'#999' }}>
                  Not Visited: <strong>{counts.not_visited}</strong>
                </div>
              </div>
            </div>
            <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end' }}>
              <button onClick={() => setShowConfirm(false)}
                style={{ background:'white', border:'1px solid #ccc',
                  padding:'8px 20px', borderRadius:'4px', cursor:'pointer',
                  fontSize:'13px', color:'#333' }}>
                Cancel
              </button>
              <button
                onClick={() => { setShowConfirm(false); handleSubmit(false) }}
                disabled={submitting}
                style={{ background:'#006600', color:'white', border:'none',
                  padding:'8px 24px', borderRadius:'4px', cursor:'pointer',
                  fontSize:'13px', fontWeight:'bold',
                  opacity: submitting ? 0.6 : 1 }}>
                {submitting ? 'Submitting...' : 'Yes, Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}