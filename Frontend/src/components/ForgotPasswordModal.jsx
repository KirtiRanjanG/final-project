import { useState, useRef, useEffect } from 'react'
import { sendOTP, verifyOTP, resetPassword } from '../api/auth'

const EyeIcon = ({ open }) =>
  open ? (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  ) : (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  )

// Step indicators
function Steps({ current }) {
  const steps = ['Email', 'OTP', 'New Password']
  return (
    <div className="flex items-center justify-center gap-2 mb-6">
      {steps.map((s, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold transition-all duration-300
            ${i < current ? 'bg-amber-400 text-black' :
              i === current ? 'bg-amber-400/20 border border-amber-400 text-amber-400' :
              'bg-white/5 border border-white/10 text-white/30'}`}>
            {i < current ? (
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            ) : i + 1}
          </div>
          <span className={`text-[10px] uppercase tracking-widest font-semibold
            ${i === current ? 'text-amber-400' : 'text-white/25'}`}>
            {s}
          </span>
          {i < steps.length - 1 && (
            <div className={`w-6 h-px mx-1 ${i < current ? 'bg-amber-400' : 'bg-white/10'}`} />
          )}
        </div>
      ))}
    </div>
  )
}

export default function ForgotPasswordModal({ onClose }) {
  const [step, setStep] = useState(0) // 0=email, 1=otp, 2=reset, 3=success
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [resendTimer, setResendTimer] = useState(0)
  const otpRefs = useRef([])
  const timerRef = useRef(null)

  // countdown timer for resend
  useEffect(() => {
    if (resendTimer > 0) {
      timerRef.current = setTimeout(() => setResendTimer(t => t - 1), 1000)
    }
    return () => clearTimeout(timerRef.current)
  }, [resendTimer])

  // auto focus first OTP box when step changes to 1
  useEffect(() => {
    if (step === 1) {
      setTimeout(() => otpRefs.current[0]?.focus(), 100)
    }
  }, [step])

  const ic = `w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-amber-400/70 focus:bg-white/10 transition-all duration-200`

  // ── STEP 0: Send OTP ──
  const handleSendOTP = async (e) => {
    e.preventDefault()
    if (!email.trim()) { setError('Please enter your email.'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Enter a valid email address.'); return }
    setLoading(true); setError('')
    try {
      await sendOTP({ email })
      setStep(1)
      setResendTimer(60) // 60 second cooldown
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send OTP. Try again.')
    } finally {
      setLoading(false)
    }
  }

  // ── STEP 1: OTP input handling ──
  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return // only digits
    const newOtp = [...otp]
    newOtp[index] = value.slice(-1) // only last digit
    setOtp(newOtp)
    setError('')
    // auto advance
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus()
    }
  }

  const handleOtpPaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length === 6) {
      setOtp(pasted.split(''))
      otpRefs.current[5]?.focus()
    }
    e.preventDefault()
  }

  const handleVerifyOTP = async (e) => {
    e.preventDefault()
    const otpString = otp.join('')
    if (otpString.length !== 6) { setError('Please enter the complete 6-digit OTP.'); return }
    setLoading(true); setError('')
    try {
      const res = await verifyOTP({ email, otp: otpString })
      setResetToken(res.data.reset_token)
      setStep(2)
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid OTP. Please try again.')
      setOtp(['', '', '', '', '', ''])
      otpRefs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  const handleResendOTP = async () => {
    if (resendTimer > 0) return
    setLoading(true); setError('')
    try {
      await sendOTP({ email })
      setOtp(['', '', '', '', '', ''])
      setResendTimer(60)
      otpRefs.current[0]?.focus()
    } catch (err) {
      setError('Failed to resend OTP.')
    } finally {
      setLoading(false)
    }
  }

  // ── STEP 2: Reset password ──
  const handleResetPassword = async (e) => {
    e.preventDefault()
    if (!newPassword) { setError('Password is required.'); return }
    if (newPassword.length < 8) { setError('Password must be at least 8 characters.'); return }
    if (newPassword !== confirmPassword) { setError('Passwords do not match.'); return }
    setLoading(true); setError('')
    try {
      await resetPassword({ email, reset_token: resetToken, new_password: newPassword, confirm_password: confirmPassword })
      setStep(3)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to reset password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="relative w-full max-w-md bg-[#0f0e1a] border border-white/10 rounded-2xl p-8 shadow-2xl">

        {/* Close button */}
        <button onClick={onClose}
          className="absolute top-4 right-4 text-white/30 hover:text-white/70 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Success state */}
        {step === 3 ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto">
              <svg className="w-8 h-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white">Password Reset!</h3>
            <p className="text-white/50 text-sm">Your password has been updated successfully. You can now log in with your new password.</p>
            <button onClick={onClose}
              className="w-full py-3 rounded-xl bg-linear-to-r from-amber-400 to-amber-500 text-black font-bold text-sm hover:from-amber-500 hover:to-amber-600 transition-all">
              Back to Login
            </button>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="mb-6">
              <h3 className="text-xl font-bold text-white">
                {step === 0 && 'Forgot Password?'}
                {step === 1 && 'Check Your Email'}
                {step === 2 && 'Set New Password'}
              </h3>
              <p className="text-white/40 text-sm mt-1">
                {step === 0 && 'Enter your registered email to receive an OTP.'}
                {step === 1 && `We sent a 6-digit OTP to ${email}`}
                {step === 2 && 'Choose a strong new password.'}
              </p>
            </div>

            {/* Step indicators */}
            <Steps current={step} />

            {/* Error */}
            {error && (
              <div className="mb-4 bg-rose-500/10 border border-rose-500/30 rounded-xl px-4 py-3">
                <p className="text-rose-400 text-sm">{error}</p>
              </div>
            )}

            {/* ── STEP 0: Email ── */}
            {step === 0 && (
              <form onSubmit={handleSendOTP} className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-white/35 font-semibold mb-1 block">
                    Registered Email
                  </label>
                  <input
                    className={ic}
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setError('') }}
                    autoFocus
                  />
                </div>
                <button type="submit" disabled={loading}
                  className="w-full py-3 rounded-xl bg-linear-to-r from-amber-400 to-amber-500 text-black font-bold text-sm hover:from-amber-500 hover:to-amber-600 transition-all disabled:opacity-50">
                  {loading ? 'Sending OTP...' : 'Send OTP →'}
                </button>
              </form>
            )}

            {/* ── STEP 1: OTP ── */}
            {step === 1 && (
              <form onSubmit={handleVerifyOTP} className="space-y-5">
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-white/35 font-semibold mb-3 block text-center">
                    Enter 6-digit OTP
                  </label>
                  {/* OTP boxes */}
                  <div className="flex gap-2 justify-center" onPaste={handleOtpPaste}>
                    {otp.map((digit, i) => (
                      <input
                        key={i}
                        ref={el => otpRefs.current[i] = el}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={e => handleOtpChange(i, e.target.value)}
                        onKeyDown={e => handleOtpKeyDown(i, e)}
                        className={`w-11 h-13 text-center text-lg font-bold bg-white/5 border rounded-xl text-white
                          focus:outline-none transition-all duration-200
                          ${digit ? 'border-amber-400 bg-amber-400/10' : 'border-white/10'}
                          focus:border-amber-400/70`}
                        style={{ height: '52px' }}
                      />
                    ))}
                  </div>
                </div>

                {/* Resend */}
                <div className="text-center">
                  <button type="button" onClick={handleResendOTP} disabled={resendTimer > 0 || loading}
                    className="text-sm text-amber-400 hover:underline disabled:text-white/30 disabled:no-underline transition-colors">
                    {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : 'Resend OTP'}
                  </button>
                </div>

                <div className="flex gap-3">
                  <button type="button" onClick={() => { setStep(0); setOtp(['','','','','','']); setError('') }}
                    className="flex-1 py-3 rounded-xl border border-white/10 text-white/50 text-sm hover:border-white/30 hover:text-white/80 transition-all">
                    ← Back
                  </button>
                  <button type="submit" disabled={loading || otp.join('').length !== 6}
                    className="flex-1 py-3 rounded-xl bg-linear-to-r from-amber-400 to-amber-500 text-black font-bold text-sm hover:from-amber-500 hover:to-amber-600 transition-all disabled:opacity-50">
                    {loading ? 'Verifying...' : 'Verify OTP →'}
                  </button>
                </div>
              </form>
            )}

            {/* ── STEP 2: New Password ── */}
            {step === 2 && (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-white/35 font-semibold mb-1 block">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      className={ic + ' pr-10'}
                      type={showPass ? 'text' : 'password'}
                      placeholder="Min. 8 characters"
                      value={newPassword}
                      onChange={e => { setNewPassword(e.target.value); setError('') }}
                      autoFocus
                    />
                    <button type="button" onClick={() => setShowPass(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70">
                      <EyeIcon open={showPass} />
                    </button>
                  </div>
                  {/* Password strength */}
                  {newPassword && (
                    <div className="mt-2 flex gap-1">
                      {[1,2,3,4].map(i => (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                          newPassword.length >= i * 3
                            ? i <= 1 ? 'bg-rose-400'
                            : i <= 2 ? 'bg-amber-400'
                            : i <= 3 ? 'bg-blue-400'
                            : 'bg-green-400'
                            : 'bg-white/10'
                        }`} />
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-widest text-white/35 font-semibold mb-1 block">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      className={ic + ' pr-10'}
                      type={showConfirm ? 'text' : 'password'}
                      placeholder="Repeat your new password"
                      value={confirmPassword}
                      onChange={e => { setConfirmPassword(e.target.value); setError('') }}
                    />
                    <button type="button" onClick={() => setShowConfirm(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70">
                      <EyeIcon open={showConfirm} />
                    </button>
                  </div>
                  {confirmPassword && newPassword !== confirmPassword && (
                    <p className="text-rose-400 text-xs mt-1">Passwords do not match.</p>
                  )}
                  {confirmPassword && newPassword === confirmPassword && (
                    <p className="text-green-400 text-xs mt-1">✓ Passwords match.</p>
                  )}
                </div>

                <button type="submit" disabled={loading}
                  className="w-full py-3 rounded-xl bg-linear-to-r from-amber-400 to-amber-500 text-black font-bold text-sm hover:from-amber-500 hover:to-amber-600 transition-all disabled:opacity-50">
                  {loading ? 'Resetting...' : 'Reset Password →'}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  )
}