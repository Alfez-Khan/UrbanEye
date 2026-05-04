import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1 = role selection, 2 = form, 3 = success (for officer/depthead)
  const [selectedRole, setSelectedRole] = useState('citizen');
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    password2: '',
    role: 'citizen',
    department: ''
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);

  useEffect(() => {
    // Fetch departments for officer/depthead selection
    authAPI.getDepartments()
      .then(({ data }) => setDepartments(data || []))
      .catch(() => setDepartments([]));
  }, []);

  const roles = [
    {
      value: 'citizen',
      icon: '👤',
      title: 'Citizen',
      desc: ['File complaints', 'Track status', 'Upvote issues'],
      access: 'Instant Access',
      badge: '✅',
      badgeColor: 'bg-emerald/15 text-emerald-light'
    },
    {
      value: 'field_officer',
      icon: '👮',
      title: 'Field Officer',
      desc: ['Resolve issues', 'Update status', 'Upload photos'],
      access: 'Needs Approval',
      badge: '⏳',
      badgeColor: 'bg-amber/15 text-amber-light'
    },
    {
      value: 'dept_head',
      icon: '🏢',
      title: 'Dept Head',
      desc: ['Manage dept', 'Assign tasks', 'View analytics'],
      access: 'Needs Approval',
      badge: '⏳',
      badgeColor: 'bg-amber/15 text-amber-light'
    }
  ];

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setForm({ ...form, role });
    setStep(2);
  };

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (form.password !== form.password2) return toast.error('Passwords do not match');

    if ((selectedRole === 'field_officer' || selectedRole === 'dept_head') && !form.department) {
      return toast.error('Please select a department');
    }

    setLoading(true);
    try {
      const payload = { ...form };
      if (payload.department) {
        payload.department = parseInt(payload.department);
      }

      await authAPI.register(payload);

      if (selectedRole === 'citizen') {
        toast.success('Account created! Please sign in.');
        navigate('/login');
      } else {
        // Show approval pending screen
        setStep(3);
      }
    } catch (err) {
      const data = err.response?.data;
      const msg = data ? Object.values(data).flat().join(' ') : 'Registration failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Success screen for officer/dept head
  if (step === 3) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center bg-aurora-deepest relative overflow-hidden p-6">
        <div className="aurora-blob aurora-blob-amber w-[300px] h-[300px] top-0 right-0 animate-float-slow" />
        <div className="w-full max-w-md text-center relative z-10">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber/15 text-4xl">
            ⏳
          </div>
          <h1 className="mb-4 text-3xl font-bold text-txt-primary">Request Submitted!</h1>
          <div className="mb-8 glass-card p-8">
            <p className="mb-4 text-lg text-txt-secondary">
              Aapka registration admin ke paas approval ke liye bhej diya gaya hai.
            </p>
            <p className="text-txt-muted">
              Approve hone ke baad aapko login karne diya jaega.
            </p>
          </div>
          <button
            onClick={() => navigate('/login')}
            className="btn-emerald px-6 py-3"
          >
            ← Back to Login
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-aurora-deepest relative overflow-hidden p-4">
      {/* Background blobs */}
      <div className="aurora-blob aurora-blob-violet w-[400px] h-[400px] -top-32 -right-32 animate-float-slow" />
      <div className="aurora-blob aurora-blob-emerald w-[350px] h-[350px] -bottom-20 -left-20 animate-float-mid" />

      <div className="w-full max-w-md relative z-10">
        {/* Brand */}
        <div className="flex items-center justify-center gap-3 mb-8 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-11 h-11 bg-gradient-to-br from-emerald to-violet flex items-center justify-center rounded-xl font-bold text-lg text-white">UE</div>
          <span className="text-2xl font-bold tracking-tight text-txt-primary">Urban<span className="text-emerald">Eye</span></span>
        </div>

        <div className="glass-card p-8 rounded-2xl">
          {/* STEP 1: Role Selection */}
          {step === 1 && (
            <div>
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-txt-primary">Choose Your Role</h2>
                <p className="mt-2 text-txt-secondary text-sm">Select how you want to contribute</p>
              </div>

              <div className="space-y-3">
                {roles.map((role) => (
                  <button
                    key={role.value}
                    type="button"
                    onClick={() => handleRoleSelect(role.value)}
                    className="w-full text-left rounded-xl border border-glass-border bg-white/[0.03] p-5 transition-all hover:border-emerald/30 hover:bg-white/[0.06] group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="text-3xl">{role.icon}</div>
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-txt-primary mb-2">{role.title}</h3>
                          <ul className="space-y-1 mb-3">
                            {role.desc.map((item, idx) => (
                              <li key={idx} className="text-sm text-txt-muted flex items-center gap-2">
                                <span className="text-emerald text-xs">•</span> {item}
                              </li>
                            ))}
                          </ul>
                          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${role.badgeColor}`}>
                            <span>{role.badge}</span>
                            <span>{role.access}</span>
                          </div>
                        </div>
                      </div>
                      <span className="material-symbols-outlined text-txt-muted group-hover:text-emerald transition-colors">arrow_forward</span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-6 text-center text-sm text-txt-secondary">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-emerald hover:text-emerald-light">
                  Sign in
                </Link>
              </div>
            </div>
          )}

          {/* STEP 2: Registration Form */}
          {step === 2 && (
            <div>
              <div className="mb-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1 text-sm font-medium text-txt-muted hover:text-emerald transition-colors"
                >
                  <span className="material-symbols-outlined text-sm">arrow_back</span>
                  Change role
                </button>
              </div>

              <div className="mb-6">
                <h2 className="text-2xl font-bold text-txt-primary">Create Account</h2>
                <p className="mt-2 text-txt-secondary text-sm">
                  Registering as <span className="font-semibold text-emerald">
                    {roles.find(r => r.value === selectedRole)?.title}
                  </span>
                </p>
              </div>

              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-txt-secondary mb-1.5">First Name *</label>
                    <input required className="input-glass" placeholder="John" value={form.first_name} onChange={set('first_name')} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-txt-secondary mb-1.5">Last Name *</label>
                    <input required className="input-glass" placeholder="Doe" value={form.last_name} onChange={set('last_name')} />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-txt-secondary mb-1.5">Username *</label>
                  <input required className="input-glass" placeholder="johndoe" value={form.username} onChange={set('username')} />
                </div>

                <div>
                  <label className="block text-sm font-medium text-txt-secondary mb-1.5">Email *</label>
                  <input required type="email" className="input-glass" placeholder="john@example.com" value={form.email} onChange={set('email')} />
                </div>

                <div>
                  <label className="block text-sm font-medium text-txt-secondary mb-1.5">Phone</label>
                  <input className="input-glass" placeholder="9876543210" value={form.phone} onChange={set('phone')} />
                </div>

                {/* Department dropdown for officer/dept head */}
                {(selectedRole === 'field_officer' || selectedRole === 'dept_head') && (
                  <div>
                    <label className="block text-sm font-medium text-txt-secondary mb-1.5">Department *</label>
                    <select required className="input-glass" value={form.department} onChange={set('department')}>
                      <option value="">Select department...</option>
                      {departments.map((dept) => (
                        <option key={dept.id} value={dept.id}>
                          {dept.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-txt-secondary mb-1.5">Password *</label>
                  <div className="relative">
                    <input required type={showPassword ? "text" : "password"} className="input-glass pr-12" placeholder="••••••••" value={form.password} onChange={set('password')} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-txt-muted hover:text-txt-primary transition">
                      <span className="material-symbols-outlined text-xl">{showPassword ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-txt-secondary mb-1.5">Confirm Password *</label>
                  <div className="relative">
                    <input required type={showPassword2 ? "text" : "password"} className="input-glass pr-12" placeholder="••••••••" value={form.password2} onChange={set('password2')} />
                    <button type="button" onClick={() => setShowPassword2(!showPassword2)} className="absolute right-3 top-1/2 -translate-y-1/2 text-txt-muted hover:text-txt-primary transition">
                      <span className="material-symbols-outlined text-xl">{showPassword2 ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald hover:bg-emerald-dark text-white py-3.5 rounded-xl font-semibold transition-all active:scale-[0.98] disabled:opacity-50"
                >
                  {loading ? 'Creating...' : (
                    selectedRole === 'citizen' ? 'Create Account' : 'Submit for Approval'
                  )}
                </button>
              </form>

              <div className="mt-6 text-center text-sm text-txt-secondary">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-emerald hover:text-emerald-light">
                  Sign in
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
