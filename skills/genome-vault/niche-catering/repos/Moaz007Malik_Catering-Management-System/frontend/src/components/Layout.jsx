import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  LayoutDashboard, Utensils, Trash2, Apple, Truck, BookOpen, ClipboardList,
  Monitor, QrCode, AlertTriangle, Tv, BarChart3, Users, Settings, Bell,
  FileText, LogOut, Menu, X, ChefHat,
} from 'lucide-react';
import { logout } from '../store/authSlice';
import { useNavigate } from 'react-router-dom';
import { useAuth, useConfig, usePermissions } from '../hooks/useAuth';
import { useSelector } from 'react-redux';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/meal-count', label: 'Meal Count', icon: Utensils, perm: 'meal_count.read' },
  { path: '/waste', label: 'WINNOW Waste', icon: Trash2, perm: 'waste.read' },
  { path: '/nutrition', label: 'Nutritics', icon: Apple, perm: 'nutrition.read' },
  { path: '/delivery', label: 'Delivery', icon: Truck, perm: 'orders.read' },
  { path: '/menus', label: 'Menus', icon: BookOpen, perm: 'menu.read' },
  { path: '/surveys', label: 'Surveys', icon: ClipboardList, perm: 'survey.read' },
  { path: '/stations', label: 'Stations', icon: ChefHat, perm: 'station.read' },
  { path: '/qr-pickup', label: 'QR Pickup', icon: QrCode, perm: 'qr_pickup.read' },
  { path: '/qr-menu', label: 'QR Menu Display', icon: Monitor, perm: 'qr_menu.read' },
  { path: '/allergy', label: 'Allergy Info', icon: AlertTriangle, perm: 'allergy.read' },
  { path: '/lounge', label: 'Lounge Screens', icon: Tv, perm: 'lounge.read' },
  { path: '/analytics', label: 'Analytics', icon: BarChart3, perm: 'analytics.read' },
  { path: '/users', label: 'Users', icon: Users, perm: 'users.read' },
  { path: '/notifications', label: 'Notifications', icon: Bell, perm: 'notifications.read' },
  { path: '/audit-logs', label: 'Audit Logs', icon: FileText, perm: 'audit.read' },
  { path: '/profile', label: 'Profile', icon: Settings },
];

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { hasPermission } = usePermissions();
  const { project } = useConfig();
  const { unreadCount } = useSelector((s) => s.notifications);

  const filteredNav = navItems.filter((item) => !item.perm || hasPermission(item.perm));

  return (
    <div className="min-h-screen">
      {/* Sidebar — fixed so it never scrolls with page content */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-64 flex-col bg-slate-900 text-white transition-transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex h-16 shrink-0 items-center gap-2 border-b border-slate-700 px-4">
          <Utensils className="h-7 w-7 text-primary-400" />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight">{project?.shortName || project?.projectName?.split(' ')[0] || 'CMS'}</p>
            <p className="text-xs text-slate-400">Catering</p>
          </div>
          <button type="button" className="ml-auto lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="sidebar-nav min-h-0 flex-1 space-y-1 overflow-y-auto overflow-x-hidden p-3">
          {filteredNav.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${active ? 'bg-primary text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
                {item.path === '/notifications' && unreadCount > 0 && (
                  <span className="ml-auto rounded-full bg-red-500 px-1.5 py-0.5 text-xs">{unreadCount}</span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="shrink-0 border-t border-slate-700 p-3">
          <button type="button" onClick={async () => { await dispatch(logout()); navigate('/login'); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white">
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main — offset by sidebar width on desktop */}
      <div className="flex min-h-screen flex-col lg:ml-64">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-4 border-b border-slate-200 bg-white px-4 lg:px-6">
          <button className="lg:hidden" onClick={() => setSidebarOpen(true)}><Menu className="h-6 w-6" /></button>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <Link to="/notifications" className="relative rounded-lg p-2 hover:bg-slate-100">
              <Bell className="h-5 w-5 text-slate-600" />
              {unreadCount > 0 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />}
            </Link>
            <Link to="/profile" className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-slate-100">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-medium text-white">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-slate-500 capitalize">{(user?.role || '').replace(/_/g, ' ')}</p>
              </div>
            </Link>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
