import { format } from 'date-fns';

type Todo = {
  id: string;
  title: string;
  description?: string | null;
  isCompleted: boolean;
  priority: 'LOW'|'MEDIUM'|'HIGH';
  dueAt?: string | null;
  createdAt: string;
};

type Props = {
  t: Todo;
  onToggle: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onUpdate: (id: string, patch: Partial<Todo>) => Promise<void>;
};

export default function TodoItem({ t, onToggle, onDelete, onUpdate }: Props) {
  return (
    <div className="card" style={{ display:'grid', gap:8 }}>
      <div className="spread">
        <div className="row">
          <input type="checkbox" checked={t.isCompleted} onChange={()=>onToggle(t.id)} />
          <div>
            <div style={{ fontWeight:700, textDecoration: t.isCompleted ? 'line-through' : 'none' }}>{t.title}</div>
            <div style={{ fontSize:12, color:'var(--muted)' }}>
              created {format(new Date(t.createdAt), 'PPp')}
              {t.dueAt ? <> • due {format(new Date(t.dueAt), 'PPp')}</> : null}
            </div>
          </div>
        </div>
        <div className="row">
          <span className="badge">{t.priority}</span>
          <button className="danger" onClick={()=>onDelete(t.id)}>Delete</button>
        </div>
      </div>
      {t.description ? <div style={{ color:'#cfd3eb' }}>{t.description}</div> : null}
      {t.description && (
        <div className="row">
          <button className="ghost" onClick={()=>onUpdate(t.id, { description: null })}>Clear description</button>
        </div>
      )}
    </div>
  );
}
