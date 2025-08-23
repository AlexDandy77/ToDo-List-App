import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../store/AuthProvider';
import Header from '../components/Header';

export default function RegisterPage() {
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const nav = useNavigate();

  return (
    <>
      <Header />
      <div className="container">
        <div className="card" style={{ maxWidth:480, margin:'40px auto' }}>
          <h2>Create account</h2>
          <p style={{ color:'var(--muted)' }}>Register to start tracking todos</p>
          <form onSubmit={async (e)=> {
            e.preventDefault();
            setErr(null);
            try { await register(email, password); nav('/todos', { replace: true }); }
            catch (e:any){ setErr(e?.response?.data?.error || e.message); }
          }}>
            <div className="row" style={{ flexDirection:'column', gap:10 }}>
              <input placeholder="Email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} />
              <input placeholder="Password (min 8 chars)" type="password" required value={password} onChange={e=>setPassword(e.target.value)} />
              {err && <div className="badge" style={{ borderColor:'var(--danger)', color:'var(--danger)' }}>{err}</div>}
              <button type="submit">Create account</button>
            </div>
          </form>
          <hr />
          <div style={{ fontSize:14 }}>Already have an account? <Link to="/login" className="link">Login</Link></div>
        </div>
      </div>
    </>
  );
}
