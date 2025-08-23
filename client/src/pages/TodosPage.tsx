import { useEffect, useMemo, useState } from 'react';
import Header from '../components/Header';
import { useAuth } from '../store/AuthProvider';
import api, { setupAuth } from '../lib/api';
import TodoItem from '../components/TodoItem';
import TodoForm from '../components/TodoForm';

type Todo = {
  id: string; title: string; description?: string | null; isCompleted: boolean;
  priority: 'LOW'|'MEDIUM'|'HIGH'; dueAt?: string | null; createdAt: string;
};

type ListResp = { data: Todo[]; pagination: { page:number; limit:number; total:number; pages:number } };

export default function TodosPage() {
  const { accessToken, setAccessToken, logout } = useAuth();
  const [items, setItems] = useState<Todo[]>([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(8);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<'all'|'active'|'completed'>('all');
  const [sortBy, setSortBy] = useState<'createdAt'|'dueAt'|'priority'>('createdAt');
  const [order, setOrder] = useState<'asc'|'desc'>('desc');
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setupAuth(() => accessToken, () => logout());
  }, [accessToken, logout]);


  const params = useMemo(() => ({ page, limit, q: q || undefined, status, sortBy, order }), [page, limit, q, status, sortBy, order]);

  async function load() {
    setLoading(true);
    const res = await api.get<ListResp>('/todos', { params });
    setItems(res.data.data);
    setTotalPages(res.data.pagination.pages);
    setLoading(false);
  }

  useEffect(() => { load().catch(console.error); /* eslint-disable-next-line */ }, [page, q, status, sortBy, order]);

  async function createTodo(payload: { title: string; description?: string; priority?: 'LOW'|'MEDIUM'|'HIGH'; dueAt?: string }) {
    await api.post('/todos', payload);
    if (page !== 1) setPage(1); else await load();
  }
  async function toggle(id: string) {
    await api.patch(`/todos/${id}/toggle`);
    await load();
  }
  async function remove(id: string) {
    await api.delete(`/todos/${id}`);
    await load();
  }
  async function update(id: string, patch: Partial<Todo>) {
    await api.patch(`/todos/${id}`, patch);
    await load();
  }

  return (
    <>
      <Header />
      <div className="container" style={{ display:'grid', gap:16 }}>
        <div className="card spread">
          <div className="row">
            <input placeholder="Search…" value={q} onChange={(e)=>{ setPage(1); setQ(e.target.value); }} />
            <select value={status} onChange={(e)=>{ setPage(1); setStatus(e.target.value as any); }}>
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="row">
            <select value={sortBy} onChange={(e)=>setSortBy(e.target.value as any)}>
              <option value="createdAt">Sort by created</option>
              <option value="dueAt">Sort by due date</option>
              <option value="priority">Sort by priority</option>
            </select>
            <select value={order} onChange={(e)=>setOrder(e.target.value as any)}>
              <option value="desc">Desc</option>
              <option value="asc">Asc</option>
            </select>
          </div>
        </div>

        <TodoForm onSubmit={createTodo} />

        {loading ? (
          <div className="card">Loading…</div>
        ) : items.length === 0 ? (
          <div className="card">No todos yet.</div>
        ) : (
          <div style={{ display:'grid', gap:12 }}>
            {items.map((t)=>(
              <TodoItem key={t.id} t={t} onToggle={toggle} onDelete={remove} onUpdate={update} />
            ))}
          </div>
        )}

        <div className="spread">
          <div className="badge muted">Page {page} / {totalPages}</div>
          <div className="row">
            <button className="ghost" disabled={page<=1} onClick={()=>setPage(p=>Math.max(1,p-1))}>Prev</button>
            <button className="ghost" disabled={page>=totalPages} onClick={()=>setPage(p=>Math.min(totalPages,p+1))}>Next</button>
          </div>
        </div>
      </div>
    </>
  );
}
