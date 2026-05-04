import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

const NAV_ITEMS = {
  citizen: [
    { to: '/dashboard', icon: 'space_dashboard', label: 'Overview' },
    { to: '/notifications', icon: 'notifications', label: 'Notifications' },
    { to: '/complaints', icon: 'assignment', label: 'My Complaints' },
    { to: '/complaints/new', icon: 'add_circle', label: 'New Complaint' },
    { to: '/map', icon: 'map', label: 'Live Map' },
    { to: '/profile', icon: 'person', label: 'Profile' },
  ],
  field_officer: [
    { to: '/dashboard', icon: 'space_dashboard', label: 'Overview' },
    { to: '/notifications', icon: 'notifications', label: 'Notifications' },
    { to: '/complaints', icon: 'assignment', label: 'Assigned Tasks' },
    { to: '/map', icon: 'map', label: 'Live Map' },
    { to: '/profile', icon: 'person', label: 'Profile' },
  ],
  dept_head: [
    { to: '/dashboard', icon: 'space_dashboard', label: 'Overview' },
    { to: '/notifications', icon: 'notifications', label: 'Notifications' },
    { to: '/complaints', icon: 'assignment', label: 'Complaints' },
    { to: '/analytics', icon: 'analytics', label: 'Analytics' },
    { to: '/map', icon: 'map', label: 'Live Map' },
    { to: '/admin/users', icon: 'group', label: 'Users' },
    { to: '/profile', icon: 'person', label: 'Profile' },
  ],
  admin: [
    { to: '/dashboard', icon: 'space_dashboard', label: 'Overview' },
    { to: '/notifications', icon: 'notifications', label: 'Notifications' },
    { to: '/complaints', icon: 'assignment', label: 'All Complaints' },
    { to: '/analytics', icon: 'analytics', label: 'Analytics' },
    { to: '/map', icon: 'map', label: 'Live Map' },
    { to: '/admin/users', icon: 'group', label: 'Manage Users' },
    { to: '/admin/approvals', icon: 'schedule', label: 'Approvals', badge: true },
    { to: '/profile', icon: 'person', label: 'Profile' },
  ],
};

const ROLE_LABELS = {
  citizen: 'Citizen',
  field_officer: 'Officer',
  dept_head: 'Dept Head',
  admin: 'Admin',
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const items = NAV_ITEMS[user?.role] || NAV_ITEMS.citizen;

  // Fetch pending approvals count for admin
  useEffect(() => {
    if (user?.role !== 'admin') return;

    const fetchPendingCount = async () => {
      try {
        const { data } = await authAPI.getApprovalCount();
        setPendingCount(data.count || 0);
      } catch (err) {
        // Silent fail
      }
    };

    fetchPendingCount();
    const interval = setInterval(fetchPendingCount, 60000); // Poll every 60 seconds

    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = (user?.first_name?.[0] || user?.username?.[0] || '?').toUpperCase();

  return (
    <div className="flex min-h-screen bg-aurora-deepest">
      {/* Sidebar */}
      <aside className="w-[260px] bg-aurora-dark/70 backdrop-blur-xl text-white flex-shrink-0 flex flex-col hidden lg:flex border-r border-glass-border">
        {/* Logo */}
        <div className="p-6 flex items-center space-x-3 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => navigate('/')}>
          <div className="w-10 h-10 bg-gradient-to-br from-emerald to-violet flex items-center justify-center rounded-xl font-bold text-lg text-white">
            UE
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight block text-txt-primary">Urban<span className="text-emerald">Eye</span></span>
            <span className="text-[10px] text-txt-muted font-medium uppercase tracking-wider">Smart City Platform</span>
          </div>
        </div>

        {/* User Chip */}
        <div className="px-5 py-4 border-b border-glass-border">
          <div className="flex items-center space-x-3 bg-white/5 p-3 rounded-xl border border-glass-border">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald to-violet flex items-center justify-center font-bold text-sm text-white">
              {initials}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate text-txt-primary">
                {user?.first_name || user?.username || 'User'}
              </p>
              <span className="text-[10px] uppercase tracking-wider bg-emerald/20 text-emerald-light px-1.5 py-0.5 rounded font-semibold">
                {ROLE_LABELS[user?.role] || 'User'}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-grow py-6 px-3 overflow-y-auto">
          <ul className="space-y-1">
            {items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/dashboard'}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group ${
                      isActive
                        ? 'bg-emerald/10 border border-emerald/20 text-emerald-light font-semibold'
                        : 'text-txt-secondary hover:text-txt-primary hover:bg-white/5 border border-transparent'
                    }`
                  }
                >
                  <div className="flex items-center">
                    <span className="material-symbols-outlined w-5 h-5 mr-3 text-[20px] group-hover:scale-110 transition-transform">
                      {item.icon}
                    </span>
                    <span className="text-sm">{item.label}</span>
                  </div>
                  {item.badge && pendingCount > 0 && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose text-xs font-bold text-white">
                      {pendingCount}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Sign Out */}
        <div className="p-5 border-t border-glass-border">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-txt-secondary hover:text-rose bg-white/5 hover:bg-rose/10 rounded-xl transition-all duration-200 border border-glass-border"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            Sign Out
          </button>
          <p className="text-txt-muted text-[10px] mt-4 text-center">© 2024 UrbanEye v1.0</p>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="flex-grow flex flex-col overflow-y-auto">
        <header className="lg:hidden bg-aurora-dark/90 backdrop-blur-xl text-white p-4 flex justify-between items-center sticky top-0 z-50 border-b border-glass-border">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-emerald to-violet flex items-center justify-center rounded-lg font-bold text-sm text-white">
              UE
            </div>
            <div>
              <span className="font-bold text-white block text-sm">UrbanEye</span>
              <span className="text-[10px] text-txt-muted">Smart City</span>
            </div>
          </div>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
          </button>
        </header>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <>
            {/* Overlay */}
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Drawer */}
            <nav className="fixed top-0 left-0 w-72 h-full bg-aurora-dark/95 backdrop-blur-xl z-50 transform transition-transform lg:hidden overflow-y-auto border-r border-glass-border">
              {/* Close Button */}
              <div className="flex items-center justify-between p-6 border-b border-glass-border">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-emerald to-violet flex items-center justify-center rounded-lg font-bold text-sm text-white">
                    UE
                  </div>
                  <span className="font-bold text-white">UrbanEye</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-white p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              {/* User Chip */}
              <div className="px-6 py-6 border-b border-glass-border">
                <div className="flex items-center space-x-3 bg-white/5 p-3 rounded-xl border border-glass-border">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald to-violet flex items-center justify-center font-bold text-sm text-white">
                    {initials}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-sm font-semibold truncate text-white">
                      {user?.first_name || user?.username || 'User'}
                    </p>
                    <span className="text-[10px] uppercase tracking-wider bg-emerald/20 text-emerald-light px-1.5 py-0.5 rounded font-semibold">
                      {ROLE_LABELS[user?.role] || 'User'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Navigation Links */}
              <ul className="py-4 space-y-1 px-3">
                {items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      end={item.to === '/dashboard'}
                      className={({ isActive }) =>
                        `flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                          isActive
                            ? 'bg-emerald/10 border border-emerald/20 text-emerald-light font-medium'
                            : 'text-txt-secondary hover:text-white hover:bg-white/5 border border-transparent'
                        }`
                      }
                    >
                      <div className="flex items-center">
                        <span className="material-symbols-outlined w-5 h-5 mr-3 text-[20px]">
                          {item.icon}
                        </span>
                        <span className="text-sm">{item.label}</span>
                      </div>
                      {item.badge && pendingCount > 0 && (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose text-xs font-bold text-white">
                          {pendingCount}
                        </span>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>

              {/* Sign Out */}
              <div className="p-4 absolute bottom-0 left-0 right-0 border-t border-glass-border">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm text-txt-secondary hover:text-rose hover:bg-rose/10 rounded-xl transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">logout</span>
                  Sign Out
                </button>
              </div>
            </nav>
          </>
        )}

        <main className="flex-grow">{children}</main>
      </div>
    </div>
  );
}
