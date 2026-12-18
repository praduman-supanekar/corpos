import { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const customerNav = [
  { icon: 'dashboard', label: 'Overview', href: '/dashboard/customer' },
  { icon: 'calendar_today', label: 'My Bookings', href: '/dashboard/customer/bookings' },
  { icon: 'rate_review', label: 'Reviews', href: '/dashboard/customer/reviews' },
  { icon: 'person', label: 'Profile', href: '/dashboard/customer/profile' },
];

const ownerNav = [
  { icon: 'dashboard',      label: 'Overview',      href: '/dashboard/owner' },
  { icon: 'calendar_month', label: 'Appointments',  href: '/dashboard/owner/bookings' },
  { icon: 'content_cut',    label: 'Services',      href: '/dashboard/owner/services' },

  { icon: 'people',         label: 'Staff',         href: '/dashboard/owner/staff' },
  { icon: 'rate_review',    label: 'Reviews',       href: '/dashboard/owner/reviews' },
  { icon: 'storefront',     label: 'Profile',       href: '/dashboard/owner/profile' },
];

const adminNav = [
  { icon: 'dashboard', label: 'Overview',   href: '/dashboard/admin' },
  { icon: 'category',  label: 'Categories', href: '/dashboard/admin/categories' },
  { icon: 'people',    label: 'Users',      href: '/dashboard/admin/users' },
  { icon: 'storefront',label: 'Salons',     href: '/dashboard/admin/salons' },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAdmin = user?.role === 'ADMIN';
  const isOwner = user?.role === 'SALON_OWNER';
  const navItems = isAdmin ? adminNav : (isOwner ? ownerNav : customerNav);
  const dashboardLabel = isAdmin ? 'Admin Platform' : (isOwner ? 'Salon Dashboard' : 'My Dashboard');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 py-6 border-b border-surface-variant">
        <Link
          to="/"
          className="font-display-lg text-display-lg-mobile tracking-tighter text-primary leading-none"
          onClick={() => setSidebarOpen(false)}
        >
          Veloura
        </Link>
        <span className="text-[10px] font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full uppercase tracking-wide">
          {isAdmin ? 'Admin' : isOwner ? 'Pro' : 'Member'}
        </span>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-on-surface-variant/60">
          {dashboardLabel}
        </p>
        {navItems.map((item) => {
          // Overview uses exact match; others use startsWith to highlight on child routes
          const isActive = item.href === '/dashboard/owner' || item.href === '/dashboard/customer' || item.href === '/dashboard/admin'
            ? location.pathname === item.href
            : location.pathname.startsWith(item.href);
          return (
            <Link
              key={item.label}
              to={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-on-surface-variant hover:bg-surface-variant hover:text-on-surface'
              }`}
            >
              <span
                className="material-symbols-outlined text-[20px] shrink-0"
                style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
              >
                {item.icon}
              </span>
              <span className="font-label-md text-label-md">{item.label}</span>
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}

        <div className="pt-4 border-t border-surface-variant mt-4">
          <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-on-surface-variant/60">
            Quick Links
          </p>
          <Link
            to="/salons"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-on-surface-variant hover:bg-surface-variant hover:text-on-surface transition-all duration-200"
          >
            <span className="material-symbols-outlined text-[20px] shrink-0">explore</span>
            <span className="font-label-md text-label-md">Discover Salons</span>
          </Link>
          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-on-surface-variant hover:bg-surface-variant hover:text-on-surface transition-all duration-200"
          >
            <span className="material-symbols-outlined text-[20px] shrink-0">home</span>
            <span className="font-label-md text-label-md">Back to Home</span>
          </Link>
        </div>
      </nav>

      {/* User footer */}
      <div className="px-3 py-4 border-t border-surface-variant">
        <div className="flex items-center gap-3 px-2 py-2 rounded-xl">
          <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-on-primary font-bold text-sm shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-label-md text-on-surface truncate">{user?.name}</p>
            <p className="text-[11px] text-on-surface-variant truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            title="Logout"
            className="shrink-0 p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error/10 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-surface">
      {/* ── Desktop Sidebar ── */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 bg-surface-container border-r border-surface-variant h-[100dvh] overflow-hidden">
        <SidebarContent />
      </aside>

      {/* ── Mobile Sidebar overlay ── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={`fixed top-0 left-0 h-full w-72 z-50 bg-surface-container border-r border-surface-variant flex flex-col md:hidden transform transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* ── Main area: topbar + scrollable content ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Topbar */}
        <header className="md:hidden shrink-0 h-14 flex items-center justify-between px-4 bg-surface border-b border-surface-variant">
          {/* Mobile hamburger */}
          <button
            className="p-2 -ml-2 rounded-lg text-on-surface-variant hover:bg-surface-variant transition-colors"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <span className="material-symbols-outlined">menu</span>
          </button>

          {/* Mobile brand */}
          <Link
            to="/"
            className="font-display-lg text-display-lg-mobile tracking-tighter text-primary"
          >
            Veloura
          </Link>

          {/* Empty div to balance flex-between */}
          <div className="w-10"></div>
        </header>

        {/* Scrollable content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-8 max-w-screen-xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
