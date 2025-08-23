import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/AuthProvider';

export default function Header() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <div className="container">
      <div className="card spread" style={{ padding: 12 }}>
        <Link to="/todos" style={{ fontWeight: 800, letterSpacing: 0.3 }}>✅ Todos</Link>
        <div className="row">
          {user && <span className="badge muted">{user.email}</span>}
          {user ? (
            <button className="ghost" onClick={async () => { await logout(); nav('/login'); }}>
              Logout
            </button>
          ) : (
            <>
              <Link to="/login" className="link">Login</Link>
              <Link to="/register" className="link">Register</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
