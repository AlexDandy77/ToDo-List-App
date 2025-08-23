import { useState } from 'react';

type Props = {
  onSubmit: (data: { title: string; description?: string; priority?: 'LOW'|'MEDIUM'|'HIGH'; dueAt?: string }) => Promise<void>;
};

export default function TodoForm({ onSubmit }: Props) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [priority, setPriority] = useState<'LOW'|'MEDIUM'|'HIGH'>('MEDIUM');
  const [dueAt, setDueAt] = useState<string>('');

  return (
    <form className="card" onSubmit={async (e) => {
      e.preventDefault();
      await onSubmit({
        title: title.trim(),
        description: desc.trim() || undefined,
        priority,
        dueAt: dueAt ? new Date(dueAt).toISOString() : undefined
      });
      setTitle(''); setDesc(''); setPriority('MEDIUM'); setDueAt('');
    }}>
      <h3>Create a new todo</h3>
      <div className="row">
        <input placeholder="Title" value={title} onChange={(e)=>setTitle(e.target.value)} required />
        <select value={priority} onChange={(e)=>setPriority(e.target.value as any)}>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>
        <input type="datetime-local" value={dueAt} onChange={(e)=>setDueAt(e.target.value)} />
        <button type="submit">Add</button>
      </div>
      <div style={{ marginTop: 8 }}>
        <input style={{ width:'100%' }} placeholder="Description (optional)" value={desc} onChange={(e)=>setDesc(e.target.value)} />
      </div>
    </form>
  );
}
