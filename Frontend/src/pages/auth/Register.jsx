import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register, getAcademicData } from "../../Api/auth";
import { useAuth } from "../../context/AuthContext";

const GradientBlob = ({ className }) => (
  <div className={`absolute rounded-full blur-3xl opacity-30 pointer-events-none ${className}`} />
);

const EyeIcon = ({ open }) =>
  open ? (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  ) : (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  );

const TEACHER_ROLES = [
  "Professor", "Associate Professor", "Assistant Professor",
  "Lecturer", "Lab Instructor", "HOD", "Dean",
];

export default function Register() {
  const [form, setForm] = useState({
    first_name: "", last_name: "", username: "", email: "",
    role: "student",
    teacher_id: "", teacher_role: "",
    roll_number: "",
    university_id: "", college_id: "", department_id: "",
    password: "", password2: "",
  });
  const [academics, setAcademics] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState("");
  const [loading, setLoading] = useState(false);

  const { loginUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    getAcademicData().then(res => setAcademics(res.data.universities));
  }, []);

  const set = (key, val) => {
    setForm(p => ({ ...p, [key]: val }));
    setErrors(p => ({ ...p, [key]: undefined }));
    setGlobalError("");
  };

  const handleUniversityChange = (val) => {
    setForm(p => ({ ...p, university_id: val, college_id: "", department_id: "" }));
    const uni = academics.find(u => u.id == val);
    setColleges(uni?.colleges || []);
    setDepartments([]);
  };

  const handleCollegeChange = (val) => {
    setForm(p => ({ ...p, college_id: val, department_id: "" }));
    const col = colleges.find(c => c.id == val);
    setDepartments(col?.departments || []);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setGlobalError("");
    setErrors({});
    try {
      const res = await register(form);
      loginUser(res.data.user, res.data.tokens);
      navigate(res.data.user.role === "teacher" ? "/teacher/dashboard" : "/student/dashboard");
    } catch (err) {
      const data = err.response?.data;
      if (data && typeof data === "object") {
        // Field-level errors from Django
        const fieldErrors = {};
        let hasFieldError = false;
        Object.entries(data).forEach(([key, val]) => {
          fieldErrors[key] = Array.isArray(val) ? val[0] : val;
          hasFieldError = true;
        });
        if (hasFieldError) setErrors(fieldErrors);
        else setGlobalError("Registration failed. Please check all fields.");
      } else {
        setGlobalError("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const ic = (field, extra = "") =>
    `w-full bg-white/5 border ${errors[field] ? "border-rose-400" : "border-white/10"} rounded-xl px-3 py-2.5 text-white placeholder-white/25 text-sm focus:outline-none focus:border-amber-400/70 focus:bg-white/10 transition-all duration-200 ${extra}`;

  const Label = ({ text }) => (
    <p className="text-[10px] uppercase tracking-widest text-white/35 font-semibold mb-1">{text}</p>
  );

  const Err = ({ field }) =>
    errors[field] ? <p className="text-rose-400 text-[10px] mt-0.5">{errors[field]}</p> : null;

  const SelectField = ({ field, value, onChange, placeholder, children, disabled }) => (
    <div className="relative">
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
        className={`${ic(field)} appearance-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed`}
        style={{ backgroundImage: "none" }}
      >
        <option value="" disabled style={{ background: "#0f0f1a" }}>{placeholder}</option>
        {children}
      </select>
      <svg className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none"
        fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex font-['Sora',sans-serif] overflow-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700&family=Playfair+Display:ital,wght@1,700&display=swap');
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-18px)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .float { animation: float 6s ease-in-out infinite; }
        .fade-up { animation: fadeUp 0.55s ease both; }
        .d1{animation-delay:.06s}.d2{animation-delay:.12s}.d3{animation-delay:.18s}
        .d4{animation-delay:.24s}.d5{animation-delay:.30s}
        .form-scroll::-webkit-scrollbar { width: 4px; }
        .form-scroll::-webkit-scrollbar-track { background: transparent; }
        .form-scroll::-webkit-scrollbar-thumb { background: rgba(251,191,36,0.2); border-radius: 99px; }
        .form-scroll::-webkit-scrollbar-thumb:hover { background: rgba(251,191,36,0.4); }
      `}</style>

      {/* ── LEFT: Form Panel ── */}
      <div className="relative w-full lg:w-[52%] flex flex-col overflow-hidden">
        <GradientBlob className="w-96 h-96 bg-amber-500 -top-32 -left-32" />
        <GradientBlob className="w-72 h-72 bg-violet-700 bottom-0 left-1/2" />

        <div className="form-scroll relative z-10 overflow-y-auto h-screen px-8 sm:px-12 xl:px-16 py-8">
          <div className="max-w-md mx-auto w-full">

            {/* Logo */}
            <div className="fade-up flex items-center gap-2.5 mb-6">
              <div className="w-9 h-9 rounded-xl bg-amber-400 flex items-center justify-center shrink-0">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                    stroke="#0a0a0f" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="text-white/60 text-sm tracking-widest uppercase font-semibold">AI-CBT Platform</span>
            </div>

            {/* Heading */}
            <div className="fade-up d1 mb-6">
              <h1 className="text-3xl font-bold text-white leading-tight">
                Create your<br />
                <span className="font-['Playfair_Display',serif] italic text-amber-400">account.</span>
              </h1>
              <p className="text-white/40 text-sm mt-1.5">
                Join your institution's CBT platform.
              </p>
            </div>

            {/* Global error */}
            {globalError && (
              <div className="mb-4 bg-rose-500/10 border border-rose-500/30 rounded-xl px-4 py-3">
                <p className="text-rose-400 text-sm">{globalError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* ── Role Selector ── */}
              <div className="fade-up d1">
                <Label text="I am a" />
                <div className="grid grid-cols-2 gap-3">
                  {["student", "teacher"].map((r) => (
                    <button key={r} type="button" onClick={() => set("role", r)}
                      className={`relative py-3.5 rounded-2xl border text-sm font-semibold capitalize transition-all duration-300
                        ${form.role === r
                          ? "border-amber-400 text-amber-400 bg-amber-400/10"
                          : "border-white/10 text-white/40 hover:border-white/30 hover:text-white/70"
                        }`}>
                      <span className="block text-xl mb-0.5">{r === "teacher" ? "🎓" : "📚"}</span>
                      {r}
                      {form.role === r && (
                        <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-400" />
                      )}
                    </button>
                  ))}
                </div>
                <Err field="role" />
              </div>

              {/* ── Personal Info ── */}
              <div className="fade-up d2">
                <Label text="Personal Information" />
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <input className={ic("first_name")} placeholder="First Name"
                        value={form.first_name} onChange={e => set("first_name", e.target.value)} />
                      <Err field="first_name" />
                    </div>
                    <div>
                      <input className={ic("last_name")} placeholder="Last Name"
                        value={form.last_name} onChange={e => set("last_name", e.target.value)} />
                      <Err field="last_name" />
                    </div>
                  </div>
                  <div>
                    <input className={ic("username")} placeholder="Username"
                      value={form.username} onChange={e => set("username", e.target.value)} />
                    <Err field="username" />
                  </div>
                  <div>
                    <input className={ic("email")} placeholder="Email Address" type="email"
                      value={form.email} onChange={e => set("email", e.target.value)} />
                    <Err field="email" />
                  </div>
                </div>
              </div>

              {/* ── Role-specific fields ── */}
              {form.role === "teacher" && (
                <div className="fade-up">
                  <Label text="Teacher Details" />
                  <div className="space-y-2.5">
                    <div>
                      <input className={ic("teacher_id")} placeholder="Teacher ID (e.g. TCH-2024-001)"
                        value={form.teacher_id} onChange={e => set("teacher_id", e.target.value)} />
                      <Err field="teacher_id" />
                    </div>
                    <div>
                      <SelectField field="teacher_role" value={form.teacher_role}
                        onChange={val => set("teacher_role", val)} placeholder="Select Designation">
                        {TEACHER_ROLES.map(r => (
                          <option key={r} value={r} style={{ background: "#0f0f1a" }}>{r}</option>
                        ))}
                      </SelectField>
                      <Err field="teacher_role" />
                    </div>
                  </div>
                </div>
              )}

              {form.role === "student" && (
                <div className="fade-up">
                  <Label text="Student Details" />
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-400/70 text-xs font-bold">#</span>
                    <input className={ic("roll_number", "pl-7")} placeholder="Roll Number"
                      value={form.roll_number} onChange={e => set("roll_number", e.target.value)} />
                  </div>
                  <Err field="roll_number" />
                </div>
              )}

              {/* ── Academic Structure ── */}
              <div className="fade-up d3">
                <Label text="Academic Information" />
                <div className="space-y-2.5">
                  <div>
                    <SelectField field="university_id" value={form.university_id}
                      onChange={handleUniversityChange} placeholder="Select University">
                      {academics.map(u => (
                        <option key={u.id} value={u.id} style={{ background: "#0f0f1a" }}>{u.name}</option>
                      ))}
                    </SelectField>
                    <Err field="university_id" />
                  </div>
                  <div>
                    <SelectField field="college_id" value={form.college_id}
                      onChange={handleCollegeChange} placeholder="Select College"
                      disabled={!colleges.length}>
                      {colleges.map(c => (
                        <option key={c.id} value={c.id} style={{ background: "#0f0f1a" }}>{c.name}</option>
                      ))}
                    </SelectField>
                    <Err field="college_id" />
                  </div>
                  <div>
                    <SelectField field="department_id" value={form.department_id}
                      onChange={val => set("department_id", val)} placeholder="Select Department"
                      disabled={!departments.length}>
                      {departments.map(d => (
                        <option key={d.id} value={d.id} style={{ background: "#0f0f1a" }}>{d.name}</option>
                      ))}
                    </SelectField>
                    <Err field="department_id" />
                  </div>
                </div>
              </div>

              {/* ── Password ── */}
              <div className="fade-up d4">
                <Label text="Security" />
                <div className="space-y-2.5">
                  <div>
                    <div className="relative">
                      <input className={ic("password", "pr-10")} placeholder="Password"
                        type={showPass ? "text" : "password"}
                        value={form.password} onChange={e => set("password", e.target.value)} />
                      <button type="button" onClick={() => setShowPass(v => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors">
                        <EyeIcon open={showPass} />
                      </button>
                    </div>
                    <Err field="password" />
                  </div>
                  <div>
                    <div className="relative">
                      <input className={ic("password2", "pr-10")} placeholder="Confirm Password"
                        type={showConfirm ? "text" : "password"}
                        value={form.password2} onChange={e => set("password2", e.target.value)} />
                      <button type="button" onClick={() => setShowConfirm(v => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors">
                        <EyeIcon open={showConfirm} />
                      </button>
                    </div>
                    <Err field="password2" />
                  </div>
                </div>
              </div>

              {/* ── Submit ── */}
              <div className="fade-up d5 space-y-3 pb-10">
                <button type="submit" disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-linear-to-r from-amber-400 to-amber-500 text-black font-bold text-sm tracking-wide hover:from-amber-500 hover:to-amber-600 hover:scale-[1.02] active:scale-95 transition-all duration-200 shadow-lg shadow-amber-500/20 hover:shadow-amber-500/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                      </svg>
                      Creating account...
                    </span>
                  ) : "Create Account →"}
                </button>
                <p className="text-center text-white/30 text-xs">
                  Already have an account?{" "}
                  <Link to="/login" className="text-amber-400 hover:underline">Sign in</Link>
                </p>
              </div>

            </form>
          </div>
        </div>
      </div>

      {/* ── RIGHT: Illustration (unchanged from your template) ── */}
      <div className="hidden lg:flex w-[48%] relative items-center justify-center bg-[#0d0d15] overflow-hidden">
        <GradientBlob className="w-125 h-125 bg-violet-800 -top-25 -right-37.5" />
        <GradientBlob className="w-96 h-96 bg-amber-600 -bottom-20 -left-20" />
        <GradientBlob className="w-64 h-64 bg-indigo-600 top-1/2 right-[10%]" />

        {/* Grid */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "40px 40px" }} />

        <div className="relative z-10" style={{ animation: "float 6s ease-in-out infinite" }}>
          <svg viewBox="0 0 420 500" width="380" xmlns="http://www.w3.org/2000/svg">
            <rect x="40" y="370" width="340" height="18" rx="9" fill="#1e1b2e" />
            <rect x="80" y="388" width="12" height="80" rx="6" fill="#1e1b2e" />
            <rect x="328" y="388" width="12" height="80" rx="6" fill="#1e1b2e" />
            <rect x="100" y="200" width="220" height="160" rx="16" fill="#1a1830" stroke="#2e2b50" strokeWidth="2" />
            <rect x="112" y="212" width="196" height="130" rx="10" fill="url(#screenGrad)" />
            <rect x="128" y="232" width="80" height="6" rx="3" fill="#f59e0b" opacity="0.9" />
            <rect x="128" y="248" width="140" height="4" rx="2" fill="#ffffff" opacity="0.15" />
            <rect x="128" y="260" width="110" height="4" rx="2" fill="#ffffff" opacity="0.10" />
            <rect x="128" y="272" width="130" height="4" rx="2" fill="#ffffff" opacity="0.10" />
            <rect x="128" y="290" width="12" height="28" rx="3" fill="white" opacity="0.2" />
            <rect x="144" y="282" width="12" height="36" rx="3" fill="white" opacity="0.3" />
            <rect x="160" y="287" width="12" height="31" rx="3" fill="white" opacity="0.2" />
            <rect x="176" y="276" width="12" height="42" rx="3" fill="#f59e0b" opacity="0.85" />
            <rect x="192" y="284" width="12" height="34" rx="3" fill="white" opacity="0.25" />
            <rect x="128" y="303" width="60" height="18" rx="5" fill="#f59e0b" opacity="0.8" />
            <rect x="193" y="360" width="34" height="12" rx="4" fill="#1e1b2e" />
            <rect x="170" y="368" width="80" height="8" rx="4" fill="#1e1b2e" />
            <rect x="120" y="393" width="180" height="30" rx="8" fill="#1a1830" stroke="#2e2b50" strokeWidth="1.5" />
            {[0,1,2,3,4,5,6,7,8].map(i => <rect key={i} x={130+i*18} y="400" width="13" height="8" rx="2" fill="#2e2b50" />)}
            {[0,1,2,3,4,5,6,7].map(i => <rect key={i+9} x={139+i*18} y="412" width="13" height="6" rx="2" fill="#2e2b50" />)}
            <rect x="315" y="394" width="34" height="22" rx="11" fill="#1a1830" stroke="#2e2b50" strokeWidth="1.5" />
            <line x1="332" y1="394" x2="332" y2="416" stroke="#2e2b50" strokeWidth="1" />
            <rect x="48" y="340" width="55" height="12" rx="3" fill="#7c3aed" />
            <rect x="52" y="328" width="48" height="12" rx="3" fill="#4f46e5" />
            <rect x="56" y="316" width="40" height="12" rx="3" fill="#2563eb" />
            <rect x="330" y="344" width="32" height="28" rx="6" fill="#1e1b2e" stroke="#2e2b50" strokeWidth="1.5" />
            <ellipse cx="346" cy="348" rx="12" ry="4" fill="#7c3aed" opacity="0.5" />
            <rect x="148" y="118" width="124" height="80" rx="16" fill="#1a1830" stroke="#2e2b50" strokeWidth="1.5" />
            <circle cx="210" cy="96" r="32" fill="#FBBF24" />
            <ellipse cx="210" cy="70" rx="32" ry="14" fill="#1a0a00" />
            <rect x="178" y="70" width="64" height="22" fill="#1a0a00" />
            <rect x="178" y="76" width="7" height="28" rx="3.5" fill="#1a0a00" />
            <rect x="235" y="76" width="7" height="28" rx="3.5" fill="#1a0a00" />
            <ellipse cx="198" cy="97" rx="6" ry="7" fill="white" />
            <ellipse cx="222" cy="97" rx="6" ry="7" fill="white" />
            <circle cx="200" cy="98" r="3.5" fill="#1a0a00" />
            <circle cx="224" cy="98" r="3.5" fill="#1a0a00" />
            <circle cx="201" cy="96.5" r="1.2" fill="white" />
            <circle cx="225" cy="96.5" r="1.2" fill="white" />
            <path d="M192 88 Q198 85 204 88" stroke="#1a0a00" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M216 88 Q222 85 228 88" stroke="#1a0a00" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M200 109 Q210 117 220 109" stroke="#d4845a" strokeWidth="2" strokeLinecap="round" fill="none" />
            <rect x="172" y="128" width="76" height="72" rx="16" fill="#7c3aed" />
            <rect x="136" y="136" width="42" height="15" rx="7.5" fill="#FBBF24" transform="rotate(6 136 136)" />
            <rect x="242" y="136" width="42" height="15" rx="7.5" fill="#FBBF24" transform="rotate(-6 264 136)" />
            <ellipse cx="155" cy="396" rx="14" ry="8" fill="#FBBF24" />
            <ellipse cx="265" cy="396" rx="14" ry="8" fill="#FBBF24" />
            <circle cx="60" cy="150" r="3" fill="#f59e0b" opacity="0.7" />
            <circle cx="362" cy="178" r="4" fill="#8b5cf6" opacity="0.6" />
            <circle cx="80" cy="258" r="2.5" fill="#34d399" opacity="0.5" />
            <circle cx="370" cy="298" r="3" fill="#f59e0b" opacity="0.5" />
            <defs>
              <linearGradient id="screenGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1e1b4b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Badges */}
        <div className="absolute top-14 right-10 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-400 text-lg">✦</div>
          <div>
            <p className="text-white text-xs font-semibold">10k+ Learners</p>
            <p className="text-white/40 text-[10px]">Active this week</p>
          </div>
        </div>
        <div className="absolute bottom-16 left-8 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl px-4 py-3">
          <p className="text-white/40 text-[10px] uppercase tracking-widest mb-1.5">Top Courses</p>
          <div className="flex gap-2">
            {["🎨", "🔬", "💻", "📐"].map((e, i) => (
              <div key={i} className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center text-base">{e}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}