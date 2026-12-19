'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, type Spot } from '@/lib/api';

type Vehicle = { _id: string; registrationNumber: string; vehicleType: string; nickname: string };
export default function Driver() {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [user, setUser] = useState('Driver');
  const [form, setForm] = useState({ registrationNumber: '', vehicleType: 'car', nickname: '' });
  const [busy, setBusy] = useState(false);
  async function load() {
    try {
      const [parking, vehicleList] = await Promise.all([api('/parking'), api('/vehicles')]);
      setSpots(parking.data);
      setVehicles(vehicleList.data);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not load driver data. Please sign in.'); }
  }
  useEffect(() => {
    try { setUser(JSON.parse(localStorage.getItem('wheelspot_user') || '{}').name || 'Driver'); } catch {}
    load();
  }, []);
  async function addVehicle(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const result = await api('/vehicles', { method: 'POST', body: JSON.stringify(form) });
      setVehicles((current) => [result.data, ...current]);
      setForm({ registrationNumber: '', vehicleType: 'car', nickname: '' });
      setMessage('Vehicle added.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save vehicle.'); }
    finally { setBusy(false); }
  }
  async function removeVehicle(id: string) {
    if (!window.confirm('Remove this vehicle from your account?')) return;
    try { await api(`/vehicles/${id}`, { method: 'DELETE' }); setVehicles(current => current.filter(v => v._id !== id)); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not remove vehicle.'); }
  }
  return <>
    <header className="nav"><div className="container navin"><Link className="brand" href="/">Wheel<b>Spot</b></Link><div className="navlinks"><Link href="/#find">Find parking</Link><button className="btn secondary small" onClick={() => { localStorage.clear(); location.href = '/login'; }}>Sign out</button></div></div></header>
    <main className="container">
      <div className="pagehead"><div className="eyebrow">Driver dashboard</div><h1>Welcome, {user}</h1><p className="muted">Discover sample locations and manage your vehicle details.</p></div>
      <div className="dashgrid"><div className="metric">Sample areas<strong>3</strong>Demo listings</div><div className="metric">Vehicles<strong>{vehicles.length}</strong>Your saved vehicles</div><div className="metric">Live availability<strong>—</strong>Not available in Phase 1</div><div className="metric">Bookings<strong>—</strong>Coming Soon</div></div>
      <div className="notice">All availability shown is sample data, not live confirmation. Booking, slot reservation and payment are disabled.</div>
      {error && <p className="error" role="alert">{error}</p>}
      <section className="section"><div className="two-col">
        <form className="card" onSubmit={addVehicle}><h2>My vehicles</h2><p className="muted">Vehicle details are private to your signed-in account.</p>
          <label>Registration number<input required maxLength={20} value={form.registrationNumber} onChange={e => setForm({ ...form, registrationNumber: e.target.value.toUpperCase() })} placeholder="e.g. MH31AB1234" /></label>
          <label>Vehicle type<select value={form.vehicleType} onChange={e => setForm({ ...form, vehicleType: e.target.value })}><option value="car">Car</option><option value="bike">Bike</option><option value="scooter">Scooter</option><option value="other">Other</option></select></label>
          <label>Nickname (optional)<input maxLength={60} value={form.nickname} onChange={e => setForm({ ...form, nickname: e.target.value })} placeholder="Daily commute" /></label>
          {message && <p className="success" role="status">{message}</p>}<button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Add vehicle'}</button>
          <div style={{ marginTop: 18 }}>{vehicles.length ? vehicles.map(v => <div key={v._id} className="card-bottom" style={{ borderTop: '1px solid #e1e8e2', padding: '12px 0' }}><span><b>{v.registrationNumber}</b> · {v.vehicleType}{v.nickname ? ` · ${v.nickname}` : ''}</span><button className="btn secondary small" onClick={() => removeVehicle(v._id)}>Remove</button></div>) : <p className="muted">No vehicles added yet.</p>}</div>
        </form>
        <div className="card"><h2>Nearby sample parking</h2><p className="muted">Sample locations · Verification pending</p><Link className="btn secondary small" href="/#find">Search and filter locations</Link>{spots.map(s => <div key={s._id} style={{ borderTop: '1px solid #e1e8e2', padding: '14px 0' }}><span className="badge pending">{s.verificationStatus}</span><h3>{s.name}</h3><p className="muted">{s.address} · Sample availability {s.availability}/{s.capacity}</p><Link className="btn secondary small" href={`/parking/${s._id}`}>View details</Link></div>)}</div>
      </div></section>
      <div className="card"><h3>Coming Soon — Planned for Next Phase</h3><p>Booking · Slot reservation · Online payment · QR pass · Booking history · Waiting list · Notifications</p></div>
    </main>
  </>;
}
