import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
          isActive ? 'bg-white/15 text-white' : 'text-emerald-50/80 hover:text-white hover:bg-white/10'
        }`
      }
    >
      {children}
    </NavLink>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const initial = user?.name?.[0]?.toUpperCase() || '?';

  return (
    <nav className="sticky top-0 z-30 bg-gradient-to-r from-emerald-700 to-emerald-600 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 flex-wrap">
        <Link to="/" className="font-bold text-lg tracking-tight flex items-center gap-2 shrink-0">
          <span className="text-xl">♻️</span>
          <span>DonateHub</span>
        </Link>

        <div className="flex items-center gap-1 flex-wrap">
          <NavItem to="/">Browse</NavItem>
          {user && (
            <>
              {user.role === 'donor' && <NavItem to="/my-items">My Items</NavItem>}
              {user.role !== 'admin' && <NavItem to="/my-requests">My Requests</NavItem>}
              {user.role === 'donor' && <NavItem to="/incoming">Incoming</NavItem>}
              {user.role === 'admin' && <NavItem to="/admin">Admin</NavItem>}
            </>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <>
              <Link to="/profile" className="hover:opacity-90 transition-opacity" title={user.name}>
                <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-xs font-semibold">
                  {initial}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="bg-emerald-900/60 hover:bg-emerald-900 transition-colors px-3 py-1.5 rounded-md text-sm font-medium"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-emerald-50/90 hover:text-white transition-colors">
                Login
              </Link>
              <Link
                to="/register"
                className="bg-white text-emerald-700 hover:bg-emerald-50 transition-colors px-3 py-1.5 rounded-md text-sm font-semibold shadow-soft"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
