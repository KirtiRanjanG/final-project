// import { useState, useEffect, useRef } from 'react'
// import { useNavigate } from 'react-router-dom'
// import { useAuth } from '../../context/AuthContext'
// import { updateProfile, getAcademicData } from '../../api/auth'
// import Navbar from '../../components/Navbar'

// const TEACHER_ROLES = [
//   'Professor','Associate Professor','Assistant Professor',
//   'Lecturer','Lab Instructor','HOD','Dean',
// ]

// const SEMESTER_OPTIONS = [
//   { value:'1', label:'1st Semester' },
//   { value:'2', label:'2nd Semester' },
//   { value:'3', label:'3rd Semester' },
//   { value:'4', label:'4th Semester' },
//   { value:'5', label:'5th Semester' },
//   { value:'6', label:'6th Semester' },
//   { value:'7', label:'7th Semester' },
//   { value:'8', label:'8th Semester' },
// ]

// const DEFAULT_AVATAR = (initials) => (
//   <div className="w-full h-full bg-linear-to-br from-violet-500 to-amber-400
//     flex items-center justify-center text-white font-bold text-3xl">
//     {initials || '?'}
//   </div>
// )

// export default function EditProfile() {
//   const { user, updateUser }  = useAuth()
//   const navigate              = useNavigate()
//   const fileRef               = useRef(null)

//   const [form, setForm]       = useState({})
//   const [preview, setPreview] = useState(null)
//   const [avatarFile, setAvatarFile] = useState(null)
//   const [academics, setAcademics]   = useState([])
//   const [colleges, setColleges]     = useState([])
//   const [departments, setDepartments] = useState([])
//   const [loading, setLoading] = useState(false)
//   const [success, setSuccess] = useState('')
//   const [error, setError]     = useState('')

//   // Pre-fill form with current user data
//   useEffect(() => {
//   if (!user) return
//   setForm({
//     first_name:    user.first_name  || '',
//     last_name:     user.last_name   || '',
//     email:         user.email       || '',
//     teacher_id:    user.teacher_profile?.teacher_id   || '',
//     teacher_role:  user.teacher_profile?.teacher_role || '',
//     roll_number:   user.student_profile?.roll_number  || '',
//     session:       user.student_profile?.session      || '',
//     semester:      user.student_profile?.semester     || '',
//     university_id: user.teacher_profile?.university_id || user.student_profile?.university_id || '',
//     college_id:    user.teacher_profile?.college_id    || user.student_profile?.college_id    || '',
//     department_id: user.teacher_profile?.department_id || user.student_profile?.department_id || '',
//   })
// }, [user])

//   // Load academic data and pre-select cascading dropdowns
//   useEffect(() => {
//     getAcademicData().then(res => {
//       const unis = res.data.universities
//       setAcademics(unis)
//       // Pre-populate college + department lists based on existing values
//       const uniId = user?.teacher_profile?.university_id || user?.student_profile?.university_id
//       if (uniId) {
//         const uni = unis.find(u => u.id == uniId)
//         if (uni) {
//           setColleges(uni.colleges || [])
//           const colId = user?.teacher_profile?.college_id || user?.student_profile?.college_id
//           if (colId) {
//             const col = uni.colleges?.find(c => c.id == colId)
//             if (col) setDepartments(col.departments || [])
//           }
//         }
//       }
//     })
//   }, [user])

//   const f = (field, val) => {
//     setForm(p => ({ ...p, [field]: val }))
//     setError(''); setSuccess('')
//   }

//   const handleUniversityChange = (val) => {
//     setForm(p => ({ ...p, university_id: val, college_id: '', department_id: '' }))
//     const uni = academics.find(u => u.id == val)
//     setColleges(uni?.colleges || [])
//     setDepartments([])
//   }

//   const handleCollegeChange = (val) => {
//     setForm(p => ({ ...p, college_id: val, department_id: '' }))
//     const col = colleges.find(c => c.id == val)
//     setDepartments(col?.departments || [])
//   }

//   const handleAvatarChange = (e) => {
//     const file = e.target.files[0]
//     if (!file) return
//     if (file.size > 5 * 1024 * 1024) { setError('Image must be under 5MB.'); return }
//     setAvatarFile(file)
//     const reader = new FileReader()
//     reader.onload = ev => setPreview(ev.target.result)
//     reader.readAsDataURL(file)
//   }

//   const handleSubmit = async (e) => {
//   e.preventDefault()
//   setLoading(true); setError(''); setSuccess('')
//   try {
//     const formData = new FormData()
//     Object.entries(form).forEach(([k, v]) => {
//       if (v !== '' && v !== null && v !== undefined) formData.append(k, v)
//     })
//     if (avatarFile) formData.append('profile_picture', avatarFile)

//     await updateProfile(formData)

//     // Force fresh profile fetch so semester_display is correct
//     const fresh = await getProfile()
//     updateUser(fresh.data)

//     setSuccess('Profile updated successfully!')
//     setAvatarFile(null)
//     window.scrollTo({ top: 0, behavior: 'smooth' })
//   } catch (err) {
//     const data = err.response?.data
//     if (typeof data === 'object') {
//       setError(Object.entries(data).map(([k,v]) => `${k}: ${v}`).join(' | '))
//     } else {
//       setError('Failed to update profile. Please try again.')
//     }
//   } finally { setLoading(false) }
// }
//   const initials = `${user?.first_name?.[0] || ''}${user?.last_name?.[0] || ''}`.toUpperCase()
//   const currentPic = user?.profile_picture
//     ? (user.profile_picture.startsWith('http')
//         ? user.profile_picture
//         : `http://localhost:8000${user.profile_picture}`)
//     : null

//   const ic = `w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800
//     focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent
//     transition-all placeholder-gray-400 bg-white`

//   const Label = ({ text, required }) => (
//     <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
//       {text} {required && <span className="text-red-400">*</span>}
//     </label>
//   )

//   return (
//     <div className="min-h-screen bg-gray-50">
//       <Navbar title={user?.role === 'teacher' ? 'Teacher Portal' : 'Student Portal'} />

//       <div className="max-w-2xl mx-auto px-4 py-8">

//         {/* Page header */}
//         <div className="mb-6 flex items-center gap-3">
//           <button onClick={() => navigate(-1)}
//             className="p-2 rounded-xl hover:bg-gray-200 transition-colors text-gray-500">
//             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
//             </svg>
//           </button>
//           <div>
//             <h1 className="text-2xl font-bold text-gray-800">Edit Profile</h1>
//             <p className="text-sm text-gray-500 mt-0.5">Update your personal information</p>
//           </div>
//         </div>

//         {/* Success */}
//         {success && (
//           <div className="mb-5 flex items-center gap-3 bg-green-50 border border-green-200
//             rounded-xl px-4 py-3">
//             <svg className="w-5 h-5 text-green-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
//             </svg>
//             <p className="text-green-700 text-sm font-medium">{success}</p>
//           </div>
//         )}

//         {/* Error */}
//         {error && (
//           <div className="mb-5 flex items-center gap-3 bg-red-50 border border-red-200
//             rounded-xl px-4 py-3">
//             <svg className="w-5 h-5 text-red-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
//                 d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
//             </svg>
//             <p className="text-red-600 text-sm">{error}</p>
//           </div>
//         )}

//         <form onSubmit={handleSubmit} className="space-y-5">

//           {/* ── Profile Picture ── */}
//           <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
//             <h2 className="text-base font-semibold text-gray-800 mb-4">Profile Picture</h2>
//             <div className="flex items-center gap-6">
//               {/* Avatar preview */}
//               <div className="relative shrink-0">
//                 <div className="w-24 h-24 rounded-full overflow-hidden ring-4 ring-violet-100">
//                   {preview ? (
//                     <img src={preview} alt="preview" className="w-full h-full object-cover" />
//                   ) : currentPic ? (
//                     <img src={currentPic} alt="avatar" className="w-full h-full object-cover" />
//                   ) : (
//                     DEFAULT_AVATAR(initials)
//                   )}
//                 </div>
//                 {/* Camera overlay button */}
//                 <button type="button" onClick={() => fileRef.current.click()}
//                   className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-violet-600
//                     flex items-center justify-center shadow-lg hover:bg-violet-700 transition-colors">
//                   <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
//                       d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
//                       d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
//                   </svg>
//                 </button>
//                 <input ref={fileRef} type="file" accept="image/*"
//                   className="hidden" onChange={handleAvatarChange} />
//               </div>
//               {/* Upload info */}
//               <div>
//                 <button type="button" onClick={() => fileRef.current.click()}
//                   className="px-4 py-2 bg-violet-50 text-violet-700 text-sm font-semibold
//                     rounded-xl hover:bg-violet-100 transition-colors border border-violet-200">
//                   {preview ? 'Change Photo' : 'Upload Photo'}
//                 </button>
//                 <p className="text-xs text-gray-400 mt-2">JPG, PNG or GIF · Max 5MB</p>
//                 {!currentPic && !preview && (
//                   <p className="text-xs text-amber-500 mt-1 flex items-center gap-1">
//                     <span>⚠️</span> Using default avatar
//                   </p>
//                 )}
//                 {preview && (
//                   <button type="button"
//                     onClick={() => { setPreview(null); setAvatarFile(null) }}
//                     className="text-xs text-red-400 hover:text-red-500 mt-1 block">
//                     Remove new photo
//                   </button>
//                 )}
//               </div>
//             </div>
//           </div>

//           {/* ── Personal Information ── */}
//           <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
//             <h2 className="text-base font-semibold text-gray-800 mb-4">Personal Information</h2>
//             <div className="space-y-4">
//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <Label text="First Name" required />
//                   <input className={ic} value={form.first_name || ''}
//                     onChange={e => f('first_name', e.target.value)}
//                     placeholder="First name" />
//                 </div>
//                 <div>
//                   <Label text="Last Name" required />
//                   <input className={ic} value={form.last_name || ''}
//                     onChange={e => f('last_name', e.target.value)}
//                     placeholder="Last name" />
//                 </div>
//               </div>
//               <div>
//                 <Label text="Email Address" required />
//                 <input className={ic} type="email" value={form.email || ''}
//                   onChange={e => f('email', e.target.value)}
//                   placeholder="email@example.com" />
//               </div>
//               {/* Username — read only */}
//               <div>
//                 <Label text="Username" />
//                 <div className={`${ic} bg-gray-50 text-gray-400 cursor-not-allowed flex items-center gap-2`}>
//                   <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
//                       d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
//                   </svg>
//                   {user?.username}
//                 </div>
//                 <p className="text-xs text-gray-400 mt-1">Username cannot be changed</p>
//               </div>
//             </div>
//           </div>

//           {/* ── Role-Specific Details ── */}
//           <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
//             <h2 className="text-base font-semibold text-gray-800 mb-4">
//               {user?.role === 'teacher' ? 'Teacher Details' : 'Student Details'}
//             </h2>

//             {user?.role === 'teacher' && (
//               <div className="space-y-4">
//                 <div>
//                   <Label text="Teacher ID" />
//                   <input className={ic} value={form.teacher_id || ''}
//                     onChange={e => f('teacher_id', e.target.value)}
//                     placeholder="e.g. TCH-2024-001" />
//                 </div>
//                 <div>
//                   <Label text="Designation" />
//                   <select className={ic} value={form.teacher_role || ''}
//                     onChange={e => f('teacher_role', e.target.value)}>
//                     <option value="">Select Designation</option>
//                     {TEACHER_ROLES.map(r => (
//                       <option key={r} value={r}>{r}</option>
//                     ))}
//                   </select>
//                 </div>
//               </div>
//             )}

//           {user?.role === 'student' && (
//              <div className="space-y-4">
//               <div>
//                  <Label text="Roll Number" />
//                  <input className={ic} value={form.roll_number || ''}
//                      onChange={e => f('roll_number', e.target.value)}
//                      placeholder="e.g. MCA2024001" />
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//              {/* Session */}
//                 <div>
//         <Label text="Session" />
//         <input
//           className={ic}
//           value={form.session || ''}
//           onChange={e => f('session', e.target.value)}
//           placeholder="e.g. 2021-2024"
//           maxLength={9}
//         />
//         <p className="text-xs text-gray-400 mt-1">
//           Format: YYYY-YYYY (e.g. 2021-2024)
//         </p>
//       </div>

//       {/* Semester */}
//       <div>
//         <Label text="Current Semester" />
//         <select className={ic} value={form.semester || ''}
//           onChange={e => f('semester', e.target.value)}>
//           <option value="">Select Semester</option>
//           {SEMESTER_OPTIONS.map(s => (
//             <option key={s.value} value={s.value}>{s.label}</option>
//           ))}
//         </select>
//       </div>
//     </div>

//     {/* Info note */}
//     <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3
//       flex items-start gap-2">
//       <span className="text-amber-500 text-sm shrink-0 mt-0.5">ℹ️</span>
//       <p className="text-amber-700 text-xs leading-relaxed">
//         Your session and semester are used by teachers to publish tests
//         specifically to your batch. Make sure these are accurate.
//       </p>
//     </div>
//   </div>
// )}
//           </div>

//           {/* ── Academic Information ── */}
//           <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
//             <h2 className="text-base font-semibold text-gray-800 mb-4">Academic Information</h2>
//             <div className="space-y-4">
//               <div>
//                 <Label text="University" />
//                 <select className={ic} value={form.university_id || ''}
//                   onChange={e => handleUniversityChange(e.target.value)}>
//                   <option value="">Select University</option>
//                   {academics.map(u => (
//                     <option key={u.id} value={u.id}>{u.name}</option>
//                   ))}
//                 </select>
//               </div>
//               <div>
//                 <Label text="College" />
//                 <select className={ic} value={form.college_id || ''}
//                   onChange={e => handleCollegeChange(e.target.value)}
//                   disabled={!colleges.length}>
//                   <option value="">Select College</option>
//                   {colleges.map(c => (
//                     <option key={c.id} value={c.id}>{c.name}</option>
//                   ))}
//                 </select>
//               </div>
//               <div>
//                 <Label text="Department" />
//                 <select className={ic} value={form.department_id || ''}
//                   onChange={e => f('department_id', e.target.value)}
//                   disabled={!departments.length}>
//                   <option value="">Select Department</option>
//                   {departments.map(d => (
//                     <option key={d.id} value={d.id}>{d.name}</option>
//                   ))}
//                 </select>
//               </div>
//             </div>
//           </div>

//           {/* ── Submit Buttons ── */}
//           <div className="flex gap-3 pb-8">
//             <button type="button" onClick={() => navigate(-1)}
//               className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600
//                 text-sm font-semibold hover:bg-gray-100 transition-colors">
//               Cancel
//             </button>
//             <button type="submit" disabled={loading}
//               className="flex-1 py-3 rounded-xl bg-violet-600 text-white text-sm font-semibold
//                 hover:bg-violet-700 active:scale-95 transition-all disabled:opacity-50
//                 disabled:cursor-not-allowed shadow-md shadow-violet-200">
//               {loading ? (
//                 <span className="flex items-center justify-center gap-2">
//                   <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
//                     <circle className="opacity-25" cx="12" cy="12" r="10"
//                       stroke="currentColor" strokeWidth="4"/>
//                     <path className="opacity-75" fill="currentColor"
//                       d="M4 12a8 8 0 018-8v8z"/>
//                   </svg>
//                   Saving...
//                 </span>
//               ) : 'Save Changes'}
//             </button>
//           </div>

//         </form>
//       </div>
//     </div>
//   )
// }




















import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { updateProfile, getAcademicData, getProfile } from '../../api/auth'
import Navbar from '../../components/Navbar'

const TEACHER_ROLES = [
  'Professor','Associate Professor','Assistant Professor',
  'Lecturer','Lab Instructor','HOD','Dean',
]

const SEMESTER_OPTIONS = [
  { value:'1', label:'1st Semester' },
  { value:'2', label:'2nd Semester' },
  { value:'3', label:'3rd Semester' },
  { value:'4', label:'4th Semester' },
  { value:'5', label:'5th Semester' },
  { value:'6', label:'6th Semester' },
  { value:'7', label:'7th Semester' },
  { value:'8', label:'8th Semester' },
]

const DEFAULT_AVATAR = (initials) => (
  <div style={{
    width:'100%', height:'100%',
    background:'linear-gradient(135deg, #7c3aed 0%, #a855f7 50%, #f59e0b 100%)',
    display:'flex', alignItems:'center', justifyContent:'center',
    color:'#fff', fontWeight:700, fontSize:'1.75rem', letterSpacing:'0.05em'
  }}>
    {initials || '?'}
  </div>
)

/* ── Shared input style ── */
const inputBase = {
  width: '100%',
  background: '#0f0f0f',
  border: '1px solid #2a2a2a',
  borderRadius: '10px',
  padding: '10px 14px',
  fontSize: '0.875rem',
  color: '#e5e5e5',
  outline: 'none',
  transition: 'border-color 0.2s, box-shadow 0.2s',
  boxSizing: 'border-box',
}

/* ── Card wrapper ── */
const Card = ({ children, style }) => (
  <div style={{
    background: '#111111',
    border: '1px solid #1f1f1f',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '16px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
    ...style
  }}>
    {children}
  </div>
)

/* ── Section heading ── */
const SectionHead = ({ children }) => (
  <p style={{
    fontSize: '0.7rem',
    fontWeight: 700,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: '#555',
    marginBottom: '18px',
  }}>
    {children}
  </p>
)

/* ── Label ── */
const Label = ({ text, required }) => (
  <label style={{
    display: 'block',
    fontSize: '0.72rem',
    fontWeight: 600,
    color: '#555',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    marginBottom: '6px',
  }}>
    {text}{required && <span style={{ color:'#f87171', marginLeft:3 }}>*</span>}
  </label>
)

/* ── Focusable input handler ── */
const StyledInput = ({ type = 'text', value, onChange, placeholder, maxLength, readOnly, icon }) => {
  const [focused, setFocused] = useState(false)
  return (
    <div style={{ position:'relative' }}>
      {icon && (
        <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#444', pointerEvents:'none' }}>
          {icon}
        </span>
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        maxLength={maxLength}
        readOnly={readOnly}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          ...inputBase,
          paddingLeft: icon ? '38px' : '14px',
          borderColor: focused ? '#7c3aed' : readOnly ? '#1a1a1a' : '#2a2a2a',
          boxShadow: focused ? '0 0 0 3px rgba(124,58,237,0.15)' : 'none',
          background: readOnly ? '#0a0a0a' : '#0f0f0f',
          color: readOnly ? '#444' : '#e5e5e5',
          cursor: readOnly ? 'not-allowed' : 'text',
        }}
      />
    </div>
  )
}

/* ── Focusable select ── */
const StyledSelect = ({ value, onChange, disabled, children }) => {
  const [focused, setFocused] = useState(false)
  return (
    <select
      value={value}
      onChange={onChange}
      disabled={disabled}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        ...inputBase,
        borderColor: focused ? '#7c3aed' : '#2a2a2a',
        boxShadow: focused ? '0 0 0 3px rgba(124,58,237,0.15)' : 'none',
        appearance: 'none',
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23555' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 12px center',
        paddingRight: '36px',
        opacity: disabled ? 0.4 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}
    >
      {children}
    </select>
  )
}

export default function EditProfile() {
  const { user, updateUser }  = useAuth()
  const navigate              = useNavigate()
  const fileRef               = useRef(null)

  const [form, setForm]       = useState({})
  const [preview, setPreview] = useState(null)
  const [avatarFile, setAvatarFile] = useState(null)
  const [academics, setAcademics]   = useState([])
  const [colleges, setColleges]     = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError]     = useState('')

  useEffect(() => {
    if (!user) return
    setForm({
      first_name:    user.first_name  || '',
      last_name:     user.last_name   || '',
      email:         user.email       || '',
      teacher_id:    user.teacher_profile?.teacher_id   || '',
      teacher_role:  user.teacher_profile?.teacher_role || '',
      roll_number:   user.student_profile?.roll_number  || '',
      session:       user.student_profile?.session      || '',
      semester:      user.student_profile?.semester     || '',
      university_id: user.teacher_profile?.university_id || user.student_profile?.university_id || '',
      college_id:    user.teacher_profile?.college_id    || user.student_profile?.college_id    || '',
      department_id: user.teacher_profile?.department_id || user.student_profile?.department_id || '',
    })
  }, [user])

  useEffect(() => {
    getAcademicData().then(res => {
      const unis = res.data.universities
      setAcademics(unis)
      const uniId = user?.teacher_profile?.university_id || user?.student_profile?.university_id
      if (uniId) {
        const uni = unis.find(u => u.id == uniId)
        if (uni) {
          setColleges(uni.colleges || [])
          const colId = user?.teacher_profile?.college_id || user?.student_profile?.college_id
          if (colId) {
            const col = uni.colleges?.find(c => c.id == colId)
            if (col) setDepartments(col.departments || [])
          }
        }
      }
    })
  }, [user])

  const f = (field, val) => {
    setForm(p => ({ ...p, [field]: val }))
    setError(''); setSuccess('')
  }

  const handleUniversityChange = (val) => {
    setForm(p => ({ ...p, university_id: val, college_id: '', department_id: '' }))
    const uni = academics.find(u => u.id == val)
    setColleges(uni?.colleges || [])
    setDepartments([])
  }

  const handleCollegeChange = (val) => {
    setForm(p => ({ ...p, college_id: val, department_id: '' }))
    const col = colleges.find(c => c.id == val)
    setDepartments(col?.departments || [])
  }

  const handleAvatarChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { setError('Image must be under 5MB.'); return }
    setAvatarFile(file)
    const reader = new FileReader()
    reader.onload = ev => setPreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(''); setSuccess('')
    try {
      const formData = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) formData.append(k, v)
      })
      if (avatarFile) formData.append('profile_picture', avatarFile)
      await updateProfile(formData)
      const fresh = await getProfile()
      updateUser(fresh.data)
      setSuccess('Profile updated successfully!')
      setAvatarFile(null)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      const data = err.response?.data
      if (typeof data === 'object') {
        setError(Object.entries(data).map(([k,v]) => `${k}: ${v}`).join(' | '))
      } else {
        setError('Failed to update profile. Please try again.')
      }
    } finally { setLoading(false) }
  }

  const initials = `${user?.first_name?.[0] || ''}${user?.last_name?.[0] || ''}`.toUpperCase()
  const currentPic = user?.profile_picture
    ? (user.profile_picture.startsWith('http')
        ? user.profile_picture
        : `http://localhost:8000${user.profile_picture}`)
    : null

  return (
    <div style={{ minHeight:'100vh', background:'#080808', color:'#e5e5e5', fontFamily:"'DM Sans', 'Segoe UI', sans-serif" }}>
      <Navbar title={user?.role === 'teacher' ? 'Teacher Portal' : 'Student Portal'} />

      <div style={{ maxWidth:640, margin:'0 auto', padding:'32px 16px 48px' }}>

        {/* ── Header ── */}
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:28 }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              width:38, height:38, borderRadius:10,
              background:'#161616', border:'1px solid #252525',
              display:'flex', alignItems:'center', justifyContent:'center',
              cursor:'pointer', color:'#888', transition:'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background='#1f1f1f'; e.currentTarget.style.color='#ccc' }}
            onMouseLeave={e => { e.currentTarget.style.background='#161616'; e.currentTarget.style.color='#888' }}
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <div>
            <h1 style={{ fontSize:'1.35rem', fontWeight:700, color:'#f0f0f0', margin:0, letterSpacing:'-0.02em' }}>
              Edit Profile
            </h1>
            <p style={{ fontSize:'0.8rem', color:'#555', margin:'2px 0 0' }}>
              Update your personal information
            </p>
          </div>
        </div>

        {/* ── Success banner ── */}
        {success && (
          <div style={{
            marginBottom:16, padding:'12px 16px',
            background:'rgba(16,185,129,0.08)', border:'1px solid rgba(16,185,129,0.2)',
            borderRadius:12, display:'flex', alignItems:'center', gap:10
          }}>
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#10b981" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
            </svg>
            <span style={{ fontSize:'0.85rem', color:'#10b981', fontWeight:500 }}>{success}</span>
          </div>
        )}

        {/* ── Error banner ── */}
        {error && (
          <div style={{
            marginBottom:16, padding:'12px 16px',
            background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)',
            borderRadius:12, display:'flex', alignItems:'center', gap:10
          }}>
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#ef4444" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <span style={{ fontSize:'0.85rem', color:'#ef4444' }}>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {/* ── Profile Picture ── */}
          <Card>
            <SectionHead>Profile Picture</SectionHead>
            <div style={{ display:'flex', alignItems:'center', gap:24 }}>
              {/* Avatar */}
              <div style={{ position:'relative', flexShrink:0 }}>
                <div style={{
                  width:88, height:88, borderRadius:'50%', overflow:'hidden',
                  border:'2px solid #2a2a2a',
                  boxShadow:'0 0 0 4px rgba(124,58,237,0.12)',
                }}>
                  {preview ? (
                    <img src={preview} alt="preview" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                  ) : currentPic ? (
                    <img src={currentPic} alt="avatar" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                  ) : (
                    DEFAULT_AVATAR(initials)
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileRef.current.click()}
                  style={{
                    position:'absolute', bottom:0, right:0,
                    width:28, height:28, borderRadius:'50%',
                    background:'#7c3aed', border:'2px solid #080808',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    cursor:'pointer', boxShadow:'0 2px 8px rgba(124,58,237,0.5)',
                  }}
                >
                  <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
                  </svg>
                </button>
                <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }} onChange={handleAvatarChange} />
              </div>

              {/* Upload info */}
              <div>
                <button
                  type="button"
                  onClick={() => fileRef.current.click()}
                  style={{
                    padding:'8px 18px',
                    background:'rgba(124,58,237,0.1)',
                    border:'1px solid rgba(124,58,237,0.25)',
                    borderRadius:9, color:'#a78bfa',
                    fontSize:'0.8rem', fontWeight:600, cursor:'pointer',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background='rgba(124,58,237,0.18)'}
                  onMouseLeave={e => e.currentTarget.style.background='rgba(124,58,237,0.1)'}
                >
                  {preview ? 'Change Photo' : 'Upload Photo'}
                </button>
                <p style={{ fontSize:'0.72rem', color:'#444', marginTop:6 }}>JPG, PNG or GIF · Max 5MB</p>
                {!currentPic && !preview && (
                  <p style={{ fontSize:'0.72rem', color:'#ca8a04', marginTop:4, display:'flex', alignItems:'center', gap:4 }}>
                    <span>⚠️</span> Using default avatar
                  </p>
                )}
                {preview && (
                  <button
                    type="button"
                    onClick={() => { setPreview(null); setAvatarFile(null) }}
                    style={{ fontSize:'0.72rem', color:'#f87171', marginTop:4, background:'none', border:'none', cursor:'pointer', padding:0 }}
                  >
                    Remove new photo
                  </button>
                )}
              </div>
            </div>
          </Card>

          {/* ── Personal Information ── */}
          <Card>
            <SectionHead>Personal Information</SectionHead>
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div>
                  <Label text="First Name" required />
                  <StyledInput value={form.first_name || ''} onChange={e => f('first_name', e.target.value)} placeholder="First name" />
                </div>
                <div>
                  <Label text="Last Name" required />
                  <StyledInput value={form.last_name || ''} onChange={e => f('last_name', e.target.value)} placeholder="Last name" />
                </div>
              </div>
              <div>
                <Label text="Email Address" required />
                <StyledInput type="email" value={form.email || ''} onChange={e => f('email', e.target.value)} placeholder="email@example.com" />
              </div>
              <div>
                <Label text="Username" />
                <StyledInput
                  value={user?.username || ''}
                  readOnly
                  icon={
                    <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                    </svg>
                  }
                />
                <p style={{ fontSize:'0.7rem', color:'#444', marginTop:5 }}>Username cannot be changed</p>
              </div>
            </div>
          </Card>

          {/* ── Role-Specific Details ── */}
          <Card>
            <SectionHead>{user?.role === 'teacher' ? 'Teacher Details' : 'Student Details'}</SectionHead>

            {user?.role === 'teacher' && (
              <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                <div>
                  <Label text="Teacher ID" />
                  <StyledInput value={form.teacher_id || ''} onChange={e => f('teacher_id', e.target.value)} placeholder="e.g. TCH-2024-001" />
                </div>
                <div>
                  <Label text="Designation" />
                  <StyledSelect value={form.teacher_role || ''} onChange={e => f('teacher_role', e.target.value)}>
                    <option value="">Select Designation</option>
                    {TEACHER_ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </StyledSelect>
                </div>
              </div>
            )}

            {user?.role === 'student' && (
              <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                <div>
                  <Label text="Roll Number" />
                  <StyledInput value={form.roll_number || ''} onChange={e => f('roll_number', e.target.value)} placeholder="e.g. MCA2024001" />
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                  <div>
                    <Label text="Session" />
                    <StyledInput
                      value={form.session || ''}
                      onChange={e => f('session', e.target.value)}
                      placeholder="e.g. 2021-2024"
                      maxLength={9}
                    />
                    <p style={{ fontSize:'0.7rem', color:'#444', marginTop:5 }}>Format: YYYY-YYYY</p>
                  </div>
                  <div>
                    <Label text="Current Semester" />
                    <StyledSelect value={form.semester || ''} onChange={e => f('semester', e.target.value)}>
                      <option value="">Select Semester</option>
                      {SEMESTER_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </StyledSelect>
                  </div>
                </div>
                {/* Info note */}
                <div style={{
                  background:'rgba(245,158,11,0.07)',
                  border:'1px solid rgba(245,158,11,0.2)',
                  borderRadius:10, padding:'11px 14px',
                  display:'flex', gap:10, alignItems:'flex-start'
                }}>
                  <span style={{ color:'#f59e0b', fontSize:'0.85rem', flexShrink:0, marginTop:1 }}>ℹ️</span>
                  <p style={{ fontSize:'0.78rem', color:'#a16207', lineHeight:1.55, margin:0 }}>
                    Your session and semester are used by teachers to publish tests specifically to your batch. Make sure these are accurate.
                  </p>
                </div>
              </div>
            )}
          </Card>

          {/* ── Academic Information ── */}
          <Card>
            <SectionHead>Academic Information</SectionHead>
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              <div>
                <Label text="University" />
                <StyledSelect value={form.university_id || ''} onChange={e => handleUniversityChange(e.target.value)}>
                  <option value="">Select University</option>
                  {academics.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </StyledSelect>
              </div>
              <div>
                <Label text="College" />
                <StyledSelect value={form.college_id || ''} onChange={e => handleCollegeChange(e.target.value)} disabled={!colleges.length}>
                  <option value="">Select College</option>
                  {colleges.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </StyledSelect>
              </div>
              <div>
                <Label text="Department" />
                <StyledSelect value={form.department_id || ''} onChange={e => f('department_id', e.target.value)} disabled={!departments.length}>
                  <option value="">Select Department</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </StyledSelect>
              </div>
            </div>
          </Card>

          {/* ── Action Buttons ── */}
          <div style={{ display:'flex', gap:12, paddingBottom:16 }}>
            <button
              type="button"
              onClick={() => navigate(-1)}
              style={{
                flex:1, padding:'12px',
                background:'#111', border:'1px solid #252525',
                borderRadius:12, color:'#888',
                fontSize:'0.875rem', fontWeight:600, cursor:'pointer',
                transition:'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background='#181818'; e.currentTarget.style.color='#bbb' }}
              onMouseLeave={e => { e.currentTarget.style.background='#111'; e.currentTarget.style.color='#888' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                flex:1, padding:'12px',
                background: loading ? '#4c1d95' : 'linear-gradient(135deg, #6d28d9, #7c3aed)',
                border:'none', borderRadius:12,
                color:'#fff', fontSize:'0.875rem', fontWeight:700,
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow:'0 4px 20px rgba(109,40,217,0.4)',
                transition:'all 0.2s',
                letterSpacing:'0.02em',
                opacity: loading ? 0.7 : 1,
              }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.boxShadow='0 6px 28px rgba(109,40,217,0.55)' }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow='0 4px 20px rgba(109,40,217,0.4)' }}
            >
              {loading ? (
                <span style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
                  <svg style={{ animation:'spin 1s linear infinite' }} width="14" height="14" fill="none" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" style={{ opacity:0.25 }}/>
                    <path fill="currentColor" d="M4 12a8 8 0 018-8v8z" style={{ opacity:0.75 }}/>
                  </svg>
                  Saving…
                </span>
              ) : 'Save Changes'}
            </button>
          </div>

        </form>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
        select option { background: #111; color: #e5e5e5; }
        input::placeholder { color: #3a3a3a; }
        input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 1000px #0f0f0f inset;
          -webkit-text-fill-color: #e5e5e5;
        }
      `}</style>
    </div>
  )
}