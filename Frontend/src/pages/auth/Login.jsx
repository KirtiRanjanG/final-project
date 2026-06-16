import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { login } from '../../api/auth'
import { useAuth } from '../../context/AuthContext'
import ForgotPasswordModal from '../../components/ForgotPasswordModal'

// ── Particle Canvas ───────────────────────────────────────────────────────────
function ParticleCanvas() {
  const canvasRef = useRef(null)
  const mouse     = useRef({ x: -9999, y: -9999 })
  const particles = useRef([])
  const rafId     = useRef(null)
  const COLORS    = ['#fbbf24','#a78bfa','#818cf8','#34d399','#f472b6','#60a5fa']
  const COUNT     = 90

  const makeParticle = useCallback((w, h) => ({
    x: Math.random() * w, y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
    r: Math.random() * 1.8 + 0.6,
    alpha: Math.random() * 0.5 + 0.15,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  }), [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const resize = () => {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
      particles.current = Array.from({ length: COUNT }, () =>
        makeParticle(canvas.width, canvas.height))
    }
    resize()
    window.addEventListener('resize', resize)
    const onMove = (e) => {
      mouse.current = {
        x: e.clientX ?? e.touches?.[0]?.clientX ?? -9999,
        y: e.clientY ?? e.touches?.[0]?.clientY ?? -9999,
      }
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('touchmove', onMove, { passive: true })

    const AR = 140, AF = 0.018, MS = 2.8, FR = 0.97
    const draw = () => {
      const { width: w, height: h } = canvas
      ctx.clearRect(0, 0, w, h)
      const ps = particles.current
      const mx = mouse.current.x, my = mouse.current.y
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i]
        const dx = mx - p.x, dy = my - p.y
        const dist = Math.sqrt(dx*dx + dy*dy)
        if (dist < AR && dist > 0.5) {
          const force = (AR - dist) / AR
          p.vx += (dx/dist) * force * AF * 3.5
          p.vy += (dy/dist) * force * AF * 3.5
        }
        p.vx *= FR; p.vy *= FR
        const spd = Math.sqrt(p.vx*p.vx + p.vy*p.vy)
        if (spd > MS) { p.vx = (p.vx/spd)*MS; p.vy = (p.vy/spd)*MS }
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0
        const prox = Math.max(0, 1 - dist/AR)
        for (let j = i+1; j < ps.length; j++) {
          const q = ps[j]
          const ld = Math.sqrt((p.x-q.x)**2 + (p.y-q.y)**2)
          if (ld < 90) {
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y)
            ctx.strokeStyle = `rgba(251,191,36,${0.06*(1-ld/90)})`
            ctx.lineWidth = 0.6; ctx.stroke()
          }
        }
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r + prox*1.4, 0, Math.PI*2)
        ctx.globalAlpha = p.alpha + prox * 0.55
        ctx.fillStyle   = p.color
        ctx.fill(); ctx.globalAlpha = 1
      }
      if (mx > 0 && my > 0) {
        const grad = ctx.createRadialGradient(mx, my, 0, mx, my, AR)
        grad.addColorStop(0, 'rgba(251,191,36,0.06)')
        grad.addColorStop(0.5, 'rgba(167,139,250,0.03)')
        grad.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.beginPath(); ctx.arc(mx, my, AR, 0, Math.PI*2)
        ctx.fillStyle = grad; ctx.fill()
      }
      rafId.current = requestAnimationFrame(draw)
    }
    draw()
    return () => {
      cancelAnimationFrame(rafId.current)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('touchmove', onMove)
    }
  }, [makeParticle])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex:0 }}
    />
  )
}

// ── Eye Icon ──────────────────────────────────────────────────────────────────
const EyeIcon = ({ open }) => open ? (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none"
    viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
  </svg>
) : (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none"
    viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
  </svg>
)

const GradientBlob = ({ className }) => (
  <div className={`absolute rounded-full blur-3xl opacity-20 pointer-events-none ${className}`}/>
)

// ── Role-based redirect helper ────────────────────────────────────────────────
const getRoleRoute = (role) => {
  if (role === 'teacher') return '/teacher/dashboard'
  if (role === 'student') return '/student/dashboard'
  if (role === 'admin')   return '/admin/dashboard'
  return '/dashboard'
}

// ── Main Login Page ───────────────────────────────────────────────────────────
export default function Login() {
  const [form,       setForm]       = useState({ username:'', password:'' })
  const [error,      setError]      = useState('')
  const [loading,    setLoading]    = useState(false)
  const [showPass,   setShowPass]   = useState(false)
  const [showForgot, setShowForgot] = useState(false)
  const { loginUser } = useAuth()
  const navigate      = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res  = await login(form)
      const { user: userData, tokens } = res.data
      loginUser(userData, tokens)
      // ── Role-based redirect ──
      navigate(getRoleRoute(userData.role))
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  // Called after OTP verified — auto-login directly to dashboard
  const handleOTPSuccess = (data) => {
    loginUser(data.user, data.tokens)
    setShowForgot(false)
    // ── Role-based redirect ──
    navigate(getRoleRoute(data.user.role))
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 overflow-hidden relative"
      style={{ background:'#0a0a0f', fontFamily:"'Sora',sans-serif" }}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700&family=Playfair+Display:ital,wght@1,700&display=swap');
        @keyframes fadeUp { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shimmer { 0%{background-position:0% 50%} 100%{background-position:200% 50%} }
        @keyframes spin-slow { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes pulse-ring {
          0%,100%{opacity:0.12;transform:translate(-50%,-50%) scale(1)}
          50%{opacity:0.22;transform:translate(-50%,-50%) scale(1.05)}
        }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        .fade-up{animation:fadeUp 0.55s ease both}
        .d1{animation-delay:.06s}.d2{animation-delay:.13s}.d3{animation-delay:.20s}
        .d4{animation-delay:.27s}.d5{animation-delay:.34s}
        .shimmer-btn{
          background:linear-gradient(90deg,#f59e0b,#fbbf24,#f59e0b,#fbbf24);
          background-size:200% auto;
          animation:shimmer 2s linear infinite;
        }
        .shimmer-btn:disabled{background:#374151;animation:none;color:#9ca3af}
        .ring-spin{animation:spin-slow 14s linear infinite}
        .ring-spin2{animation:spin-slow 10s linear infinite reverse}
        .glass-card{
          background:rgba(255,255,255,0.04);
          border:1px solid rgba(255,255,255,0.08);
          backdrop-filter:blur(28px);
          -webkit-backdrop-filter:blur(28px);
          box-shadow:0 32px 64px rgba(0,0,0,0.5),inset 0 1px 0 rgba(255,255,255,0.07);
        }
        .input-dark{
          width:100%;
          background:rgba(255,255,255,0.05);
          border:1px solid rgba(255,255,255,0.09);
          border-radius:12px;
          padding:12px 16px 12px 42px;
          color:white;
          font-size:14px;
          font-family:'Sora',sans-serif;
          outline:none;
          transition:border-color 0.2s,background 0.2s,box-shadow 0.2s;
          box-sizing:border-box;
        }
        .input-dark::placeholder{color:rgba(255,255,255,0.22)}
        .input-dark:focus{
          border-color:rgba(251,191,36,0.55);
          background:rgba(255,255,255,0.08);
          box-shadow:0 0 0 3px rgba(251,191,36,0.07);
        }
        .input-pr{padding-right:44px}
      `}</style>

      <ParticleCanvas/>

      {/* Blobs */}
      <GradientBlob className="w-130 h-130 bg-amber-600 -top-40 -left-40"/>
      <GradientBlob className="w-96 h-96 bg-violet-700 bottom-0 -right-20"/>
      <GradientBlob className="w-72 h-72 bg-indigo-600 top-1/2 left-1/4"/>

      {/* Decorative rings */}
      <div className="ring-spin fixed top-16 right-16 w-32 h-32 rounded-full
        border border-dashed border-amber-400/15 pointer-events-none"
        style={{ zIndex:1 }}/>
      <div className="ring-spin2 fixed bottom-16 left-16 w-20 h-20 rounded-full
        border border-dashed border-violet-400/15 pointer-events-none"
        style={{ zIndex:1 }}/>
      <div className="pointer-events-none fixed rounded-full border border-amber-400/10"
        style={{
          zIndex:1, width:'500px', height:'500px',
          left:'50%', top:'50%',
          transform:'translate(-50%,-50%)',
          animation:'pulse-ring 3s ease-in-out infinite',
        }}/>

      {/* Card */}
      <div className="relative w-full max-w-md" style={{ zIndex:10 }}>

        {/* Logo */}
        <div className="fade-up flex items-center justify-center gap-3 mb-8">
          <div style={{
            width:'44px', height:'44px', borderRadius:'12px',
            background:'#fbbf24',
            boxShadow:'0 8px 24px rgba(251,191,36,0.35)',
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                stroke="#0a0a0f" strokeWidth="2.3"
                strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span style={{
            color:'white', fontWeight:700,
            fontSize:'20px', letterSpacing:'-0.3px',
          }}>
            ACADEMIA
          </span>
        </div>

        <div className="glass-card rounded-3xl p-8 fade-up d1">

          {/* Heading */}
          <div className="text-center mb-7 fade-up d1">
            <h1 style={{ fontSize:'28px', fontWeight:700, color:'white', lineHeight:1.2 }}>
              Welcome{' '}
              <span style={{
                fontFamily:"'Playfair Display',serif",
                fontStyle:'italic', color:'#fbbf24',
              }}>
                back.
              </span>
            </h1>
            <p style={{ color:'rgba(255,255,255,0.38)', fontSize:'13px', marginTop:'6px' }}>
              Sign in to continue your journey
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="fade-up flex items-center gap-2.5 mb-5 rounded-xl px-4 py-3"
              style={{
                background:'rgba(239,68,68,0.08)',
                border:'1px solid rgba(239,68,68,0.2)',
              }}>
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24"
                stroke="#f87171">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <p style={{ color:'#f87171', fontSize:'13px' }}>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* Username */}
            <div className="fade-up d2 mb-4">
              <label style={{
                display:'block', fontSize:'10px', fontWeight:600,
                color:'rgba(255,255,255,0.35)', textTransform:'uppercase',
                letterSpacing:'0.1em', marginBottom:'6px',
              }}>
                Username
              </label>
              <div style={{ position:'relative' }}>
                <span style={{
                  position:'absolute', left:'13px', top:'50%',
                  transform:'translateY(-50%)',
                  color:'rgba(255,255,255,0.25)',
                  display:'flex', pointerEvents:'none',
                }}>
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                  </svg>
                </span>
                <input
                  type="text"
                  className="input-dark"
                  placeholder="Enter your username"
                  value={form.username}
                  onChange={e => setForm({...form, username: e.target.value})}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="fade-up d3 mb-2">
              <label style={{
                display:'block', fontSize:'10px', fontWeight:600,
                color:'rgba(255,255,255,0.35)', textTransform:'uppercase',
                letterSpacing:'0.1em', marginBottom:'6px',
              }}>
                Password
              </label>
              <div style={{ position:'relative' }}>
                <span style={{
                  position:'absolute', left:'13px', top:'50%',
                  transform:'translateY(-50%)',
                  color:'rgba(255,255,255,0.25)',
                  display:'flex', pointerEvents:'none',
                }}>
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                  </svg>
                </span>
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input-dark input-pr"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  style={{
                    position:'absolute', right:'13px', top:'50%',
                    transform:'translateY(-50%)',
                    color:'rgba(255,255,255,0.28)',
                    background:'none', border:'none',
                    cursor:'pointer', display:'flex',
                    padding:0, transition:'color 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.color='rgba(255,255,255,0.65)'}
                  onMouseLeave={e => e.currentTarget.style.color='rgba(255,255,255,0.28)'}>
                  <EyeIcon open={showPass}/>
                </button>
              </div>
            </div>

            {/* Forgot password */}
            <div className="fade-up d3 flex justify-end mb-5">
              <span
                onClick={() => setShowForgot(true)}
                style={{
                  color:'#fbbf24', fontSize:'12px',
                  cursor:'pointer', fontWeight:500,
                }}
                onMouseEnter={e => e.target.style.textDecoration='underline'}
                onMouseLeave={e => e.target.style.textDecoration='none'}>
                Forgot password?
              </span>
            </div>

            {/* Submit */}
            <div className="fade-up d4">
              <button
                type="submit"
                disabled={loading}
                className="shimmer-btn"
                style={{
                  width:'100%', padding:'14px', borderRadius:'12px',
                  color:'#0a0a0f', fontWeight:700, fontSize:'14px',
                  letterSpacing:'0.03em', border:'none',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  boxShadow:'0 8px 24px rgba(251,191,36,0.2)',
                  transition:'transform 0.15s',
                }}
                onMouseEnter={e => { if (!loading) e.currentTarget.style.transform='scale(1.02)' }}
                onMouseLeave={e => e.currentTarget.style.transform='scale(1)'}
                onMouseDown={e  => e.currentTarget.style.transform='scale(0.97)'}
                onMouseUp={e    => e.currentTarget.style.transform='scale(1.02)'}>
                {loading ? (
                  <span style={{
                    display:'flex', alignItems:'center',
                    justifyContent:'center', gap:'8px',
                  }}>
                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24"
                      style={{ animation:'spin 1s linear infinite' }}>
                      <circle cx="12" cy="12" r="10" stroke="currentColor"
                        strokeWidth="4" opacity="0.25"/>
                      <path fill="currentColor" opacity="0.75"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Signing in...
                  </span>
                ) : 'Sign In →'}
              </button>
            </div>

          </form>

          {/* Divider */}
          <div className="fade-up d4 flex items-center gap-3 my-5">
            <div style={{ flex:1, height:'1px', background:'rgba(255,255,255,0.07)' }}/>
            <span style={{
              color:'rgba(255,255,255,0.18)', fontSize:'10px',
              textTransform:'uppercase', letterSpacing:'0.1em',
            }}>
              or
            </span>
            <div style={{ flex:1, height:'1px', background:'rgba(255,255,255,0.07)' }}/>
          </div>

          {/* Register link */}
          <div className="fade-up d5 text-center">
            <p style={{ color:'rgba(255,255,255,0.28)', fontSize:'13px' }}>
              Don't have an account?{' '}
              <Link
                to="/register"
                style={{ color:'#fbbf24', fontWeight:600, textDecoration:'none' }}
                onMouseEnter={e => e.target.style.textDecoration='underline'}
                onMouseLeave={e => e.target.style.textDecoration='none'}>
                Register
              </Link>
            </p>
          </div>

        </div>

        {/* Trust badge */}
        <div className="fade-up d5 flex items-center justify-center gap-2 mt-5">
          <span style={{
            width:'7px', height:'7px', borderRadius:'50%',
            background:'#34d399', display:'inline-block',
            boxShadow:'0 0 8px rgba(52,211,153,0.6)',
            animation:'pulse 2s ease-in-out infinite',
          }}/>
          <span style={{ color:'rgba(255,255,255,0.22)', fontSize:'11px' }}>
            256-bit encrypted · Secure login
          </span>
        </div>

      </div>

      {/* Forgot Password Modal */}
      {showForgot && (
        <ForgotPasswordModal
          onClose={() => setShowForgot(false)}
          onSuccess={handleOTPSuccess}
        />
      )}

    </div>
  )
}