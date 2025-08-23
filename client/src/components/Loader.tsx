export default function Loader({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="container">
      <div className="card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{label}</div>
      </div>
    </div>
  );
}
