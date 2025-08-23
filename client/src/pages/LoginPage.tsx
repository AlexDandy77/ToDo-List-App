import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../store/AuthProvider';
import Header from '../components/Header';

export default function LoginPage() {
  const { login, ready } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const nav = useNavigate();
  const loc = useLocation();
  const from = (loc.state as any)?.from?.pathname || '/todos';

  if (!ready) return null;

  return (
    <>
      <Header />
      <div className="container">
        <div className="card" style={{ maxWidth:480, margin:'40px auto' }}>
          <h2>Welcome back</h2>
          <p style={{ color:'var(--muted)' }}>Log into your account</p>
          <form onSubmit={async (e)=> {
            e.preventDefault();
            setErr(null);
            try { await login(email, password); nav(from, { replace: true }); }
            catch (e:any){ setErr(e?.response?.data?.error || e.message); }
          }}>
            <div className="row" style={{ flexDirection:'column', gap:10 }}>
              <input placeholder="Email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} />
              <input placeholder="Password" type="password" required value={password} onChange={e=>setPassword(e.target.value)} />
              {err && <div className="badge" style={{ borderColor:'var(--danger)', color:'var(--danger)' }}>{err}</div>}
              <button type="submit">Login</button>
            </div>
          </form>
          <hr />
          <div style={{ fontSize:14 }}>No account? <Link to="/register" className="link">Register</Link></div>
        </div>
      </div>
    </>
  );
}
