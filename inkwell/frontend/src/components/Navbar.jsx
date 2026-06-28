import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">✏️ Inkwell</Link>
      <div className="nav-actions">
        {user ? (
          <>
            <Link to="/write" className="btn btn-sm">+ Write</Link>
            <Link to="/profile" className="avatar-btn" title={user.name}>
              {user.name.slice(0, 2).toUpperCase()}
            </Link>
            <button className="btn btn-sm btn-ghost" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-sm">Log in</Link>
            <Link to="/register" className="btn btn-sm btn-primary">Sign up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
