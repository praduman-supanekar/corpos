import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-500 border-b ${
      scrolled 
        ? 'bg-surface/65 backdrop-blur-md shadow-[0_8px_30px_rgba(91,58,94,0.12)] border-outline-variant/40' 
        : 'bg-surface/45 backdrop-blur-md shadow-[0_4_20px_rgba(91,58,94,0.03)] border-outline-variant/10'
    }`}>
      <div className="flex justify-between items-center px-margin-mobile md:px-margin-desktop py-4 max-w-container-max mx-auto">
        <Link to="/" className="flex items-center text-primary group" aria-label="Veloura Home">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="transition-transform duration-300 group-hover:scale-105">
            <path d="M4 4L20 36L28 36L12 4H4Z" fill="currentColor" />
            <path d="M36 4L20 36L17 36L33 4H36Z" fill="currentColor" opacity="0.4" />
          </svg>
        </Link>
        <ul className="hidden md:flex space-x-8">
          <li>
            <Link to="/salons" className="font-label-md text-label-md text-primary hover:text-primary border-transparent border-b-2 hover:border-primary pb-1 transition-all duration-300">
              Discovery
            </Link>
          </li>

          <li>
            <Link to="/community" className="font-label-md text-label-md text-secondary hover:text-primary transition-colors duration-300">
              Community
            </Link>
          </li>
          {isAuthenticated && (
            <li>
              <Link
                to={
                  user?.role === 'ADMIN'
                    ? '/dashboard/admin'
                    : user?.role === 'SALON_OWNER'
                    ? '/dashboard/owner'
                    : '/dashboard/customer'
                }
                className="font-label-md text-label-md text-secondary hover:text-primary transition-colors duration-300"
              >
                Workspace
              </Link>
            </li>
          )}
        </ul>
        <div className="flex items-center space-x-4">
          {isAuthenticated ? (
            <>
              <div className="hidden md:flex items-center space-x-2 text-secondary">
                <span className="material-symbols-outlined text-primary">person</span>
                <span className="font-label-sm text-on-surface-variant">{user?.name}</span>
              </div>
              <button 
                onClick={handleLogout}
                className="text-error font-label-md px-3 py-2 hover:bg-error/10 rounded-lg transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-secondary hover:text-primary font-label-md transition-colors">
                Login
              </Link>
              <Link to="/register" className="bg-primary-container text-on-primary font-label-md text-label-md px-6 py-3 rounded-xl hover:opacity-90 active:scale-[0.98] transition-all duration-200 shadow-[0_4_20px_rgba(91,58,94,0.05)]">
                Get Started
              </Link>
            </>
          )}
          <button 
            className="md:hidden p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors ml-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <span className="material-symbols-outlined">{mobileMenuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden overflow-hidden transition-all duration-300 ${mobileMenuOpen ? 'max-h-96 border-b border-outline-variant/40' : 'max-h-0'}`}>
        <ul className="px-margin-mobile py-4 space-y-4 bg-surface-container-lowest/95 backdrop-blur-md">
          <li>
            <Link to="/salons" onClick={() => setMobileMenuOpen(false)} className="block font-label-md text-label-md text-primary">
              Discovery
            </Link>
          </li>
          <li>
            <Link to="/community" onClick={() => setMobileMenuOpen(false)} className="block font-label-md text-label-md text-secondary hover:text-primary">
              Community
            </Link>
          </li>
          {isAuthenticated && (
            <li>
              <Link
                to={
                  user?.role === 'ADMIN'
                    ? '/dashboard/admin'
                    : user?.role === 'SALON_OWNER'
                    ? '/dashboard/owner'
                    : '/dashboard/customer'
                }
                onClick={() => setMobileMenuOpen(false)}
                className="block font-label-md text-label-md text-secondary hover:text-primary"
              >
                Workspace
              </Link>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
}
