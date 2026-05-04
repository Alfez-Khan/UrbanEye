import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [approvalError, setApprovalError] = useState(null); // { type: 'pending' | 'rejected', message: string }
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApprovalError(null); // Clear previous errors

    if (!username || !password) return toast.error('Please fill in all fields');
    setLoading(true);
    try {
      await login({ username, password });
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      const errorData = err.response?.data;

      // Check for approval-related errors
      if (errorData?.error === 'approval_pending') {
        setApprovalError({
          type: 'pending',
          message: errorData.message || 'Aapka account abhi admin se approve hone ka wait kar raha hai.'
        });
      } else if (errorData?.error === 'approval_rejected') {
        setApprovalError({
          type: 'rejected',
          message: errorData.message || 'Aapka registration reject ho gaya. Admin se contact karo.'
        });
      } else {
        toast.error(errorData?.detail || errorData?.message || 'Invalid credentials');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-aurora-deepest relative overflow-hidden p-4">
      {/* Background blobs */}
      <div className="aurora-blob aurora-blob-emerald w-[400px] h-[400px] -top-32 -left-32 animate-float-slow" />
      <div className="aurora-blob aurora-blob-violet w-[350px] h-[350px] -bottom-20 -right-20 animate-float-mid" />

      <div className="w-full max-w-md relative z-10">
        {/* Brand */}
        <div className="flex items-center justify-center gap-3 mb-10 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-11 h-11 bg-gradient-to-br from-emerald to-violet flex items-center justify-center rounded-xl font-bold text-lg text-white">UE</div>
          <span className="text-2xl font-bold tracking-tight text-txt-primary">Urban<span className="text-emerald">Eye</span></span>
        </div>

        {/* Login Card */}
        <div className="glass-card p-8 rounded-2xl">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-txt-primary">Sign in</h2>
            <p className="mt-2 text-txt-secondary text-sm">Enter your credentials to continue to the portal.</p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-txt-secondary mb-2" htmlFor="username">Username or Email</label>
              <input className="input-glass" id="username" placeholder="e.g. johndoe@indore.gov" type="text" value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-txt-secondary mb-2" htmlFor="password">Password</label>
              <div className="relative">
                <input className="input-glass pr-12" id="password" placeholder="••••••••" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-txt-muted hover:text-txt-primary transition"
                >
                  <span className="material-symbols-outlined text-xl">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>
            <div className="flex items-center">
              <input className="h-4 w-4 rounded border-glass-border bg-aurora-dark text-emerald focus:ring-emerald/30" id="remember-me" type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              <label className="ml-2 block text-sm text-txt-secondary" htmlFor="remember-me">Keep me logged in</label>
            </div>
            <button className="w-full flex items-center justify-center gap-2 bg-emerald hover:bg-emerald-dark text-white py-3.5 rounded-xl font-semibold transition-all active:scale-[0.98] disabled:opacity-50" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
              {!loading && <span className="material-symbols-outlined text-lg">arrow_right_alt</span>}
            </button>
          </form>

          {/* Approval Error Messages */}
          {approvalError && (
            <div className={`mt-6 rounded-xl border p-4 ${
              approvalError.type === 'pending'
                ? 'bg-amber/10 border-amber/30'
                : 'bg-rose/10 border-rose/30'
            }`}>
              <div className="flex gap-3">
                <span className={`material-symbols-outlined text-2xl ${
                  approvalError.type === 'pending' ? 'text-amber' : 'text-rose'
                }`}>
                  {approvalError.type === 'pending' ? 'schedule' : 'cancel'}
                </span>
                <div className="flex-1">
                  <h4 className={`text-sm font-bold ${
                    approvalError.type === 'pending' ? 'text-amber-light' : 'text-rose-light'
                  }`}>
                    {approvalError.type === 'pending' ? '⏳ Approval Pending' : '❌ Request Rejected'}
                  </h4>
                  <p className={`mt-1 text-sm ${
                    approvalError.type === 'pending' ? 'text-amber/80' : 'text-rose/80'
                  }`}>
                    {approvalError.message}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 text-center">
            <p className="text-sm text-txt-secondary">
              New citizen?{' '}
              <Link className="font-semibold text-emerald hover:text-emerald-light" to="/register">Create account</Link>
            </p>
          </div>
        </div>

        {/* Demo Access */}
        <div className="mt-6 glass-card p-4 rounded-xl border-violet/20">
          <div className="flex gap-3">
            <span className="material-symbols-outlined text-violet">info</span>
            <div>
              <h4 className="text-sm font-semibold text-violet-light">Demo Access</h4>
              <p className="mt-1 text-xs leading-relaxed text-txt-muted">
                Use <span className="font-semibold text-txt-secondary">citizen_test</span> and password <span className="font-semibold text-txt-secondary">fixmycity123</span> to explore the portal features.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
