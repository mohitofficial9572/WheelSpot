'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

type Loc = { _id: string; name: string; address: string; description?: string; capacity: number; approvalStatus: string; location?: { coordinates: number[] }; allowedVehicleTypes?: string[]; operatingHours?: string; pricing?: string; photos?: string[]; authorizationDocuments?: string[] };
type Form = { name: string; address: string; description: string; lat: string; lng: string; capacity: string; allowedVehicleTypes: string[]; operatingHours: string; pricing: string; photos: string; authorizationDocuments: string };
const blank: Form = { name: '', address: '', description: '', lat: '21.1458', lng: '79.0822', capacity: '10', allowedVehicleTypes: ['car'], operatingHours: '', pricing: '', photos: '', authorizationDocuments: '' };
const splitUrls = (value: string) => value.split(/[,\n]/).map(x => x.trim()).filter(Boolean);
const toForm = (p: Loc): Form => ({ name: p.name, address: p.address, description: p.description || '', lat: String(p.location?.coordinates?.[1] ?? 21.1458), lng: String(p.location?.coordinates?.[0] ?? 79.0822), capacity: String(p.capacity), allowedVehicleTypes: p.allowedVehicleTypes || [], operatingHours: p.operatingHours || '', pricing: p.pricing || '', photos: (p.photos || []).join('\n'), authorizationDocuments: (p.authorizationDocuments || []).join('\n') });
export default function Owner() {
  const [rows, setRows] = useState<Loc[]>([]); const [error, setError] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false); const [loading, setLoading] = useState(true); const [editing, setEditing] = useState(''); const [form, setForm] = useState<Form>(blank);
  async function load() { setLoading(true); try { const r = await api('/owner/dashboard'); setRows(r.data.locations); setError(''); } catch (e) { setError(e instanceof Error ? e.message : 'Unable to load owner data. Please sign in as an owner.'); } finally { setLoading(false); } }
  useEffect(() => { load(); }, []);
  function change(key: keyof Form, value: string) { setForm(x => ({ ...x, [key]: value })); }
  function vehicles(value: string) { setForm(x => ({ ...x, allowedVehicleTypes: value.split(',').map(v => v.trim().toLowerCase()).filter(Boolean) })); }
  function body() { return { ...form, lat: Number(form.lat), lng: Number(form.lng), capacity: Number(form.capacity), photos: splitUrls(form.photos), authorizationDocuments: splitUrls(form.authorizationDocuments) }; }
  async function submit(e: React.FormEvent) { e.preventDefault(); setBusy(true); setError(''); setMessage(''); try { const r = editing ? await api(`/owner/locations/${editing}`, { method: 'PATCH', body: JSON.stringify(body()) }) : await api('/parking', { method: 'POST', body: JSON.stringify(body()) }); setMessage(r.message); setForm(blank); setEditing(''); await load(); } catch (e) { setError(e instanceof Error ? e.message : 'Could not save location.'); } finally { setBusy(false); } }
  function beginEdit(item: Loc) { setEditing(item._id); setForm(toForm(item)); setMessage(''); document.getElementById('location-form')?.scrollIntoView({ behavior: 'smooth' }); }
  return <><header className="nav"><div className="container navin"><Link className="brand" href="/">Wheel<b>Spot</b></Link><Link className="btn secondary small" href="/login">Sign in</Link></div></header><main className="container">
    <div className="pagehead"><div className="eyebrow">Owner / attendant portal</div><h1>Parking locations</h1><p className="muted">Edits return the listing to pending review. Only administrators can approve it.</p></div>
    <div className="notice">Photo and authorization document fields accept URLs for this demo; verify the documents and permission separately. Submissions are not automatically authorized.</div>
    {error && <p className="error" role="alert">{error}</p>}
    <div className="dashgrid"><div className="metric">Locations<strong>{rows.length}</strong>Submitted</div><div className="metric">Capacity<strong>{rows.reduce((n, p) => n + p.capacity, 0)}</strong>Owner-submitted</div><div className="metric">Pending<strong>{rows.filter(p => p.approvalStatus === 'pending').length}</strong>Awaiting review</div><div className="metric">Approved<strong>{rows.filter(p => p.approvalStatus === 'approved').length}</strong>Admin reviewed</div></div>
    <div className="two-col" style={{ marginTop: 18 }}>
      <form id="location-form" className="card" onSubmit={submit}><h2>{editing ? 'Edit location' : 'Submit a location'}</h2><div className="formgrid">
        <label className="wide">Parking name<input required minLength={2} value={form.name} onChange={e => change('name', e.target.value)} /></label>
        <label className="wide">Address<input required minLength={5} value={form.address} onChange={e => change('address', e.target.value)} /></label>
        <label className="wide">Description<textarea value={form.description} onChange={e => change('description', e.target.value)} /></label>
        <label>Capacity<input type="number" min="0" value={form.capacity} onChange={e => change('capacity', e.target.value)} /></label>
        <label>Allowed vehicles<input value={form.allowedVehicleTypes.join(', ')} onChange={e => vehicles(e.target.value)} placeholder="car, bike, scooter" /></label>
        <label>Latitude<input type="number" step="any" value={form.lat} onChange={e => change('lat', e.target.value)} /></label>
        <label>Longitude<input type="number" step="any" value={form.lng} onChange={e => change('lng', e.target.value)} /></label>
        <label>Operating hours<input value={form.operatingHours} onChange={e => change('operatingHours', e.target.value)} /></label>
        <label>Pricing information<input value={form.pricing} onChange={e => change('pricing', e.target.value)} /></label>
        <label className="wide">Photo URLs (one per line)<textarea value={form.photos} onChange={e => change('photos', e.target.value)} placeholder="https://…" /></label>
        <label className="wide">Authorization document URLs (one per line)<textarea value={form.authorizationDocuments} onChange={e => change('authorizationDocuments', e.target.value)} placeholder="https://…" /></label>
      </div>{error && <p className="error">{error}</p>}{message && <p className="success" role="status">{message}</p>}<div className="hero-actions"><button className="btn" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save and resubmit for review' : 'Submit for review'}</button>{editing && <button type="button" className="btn secondary" onClick={() => { setEditing(''); setForm(blank); }}>Cancel edit</button>}</div></form>
      <div className="card"><h2>Your submitted locations</h2>{loading ? <div className="loading">Loading submissions…</div> : rows.length ? rows.map(item => <div key={item._id} style={{ borderTop: '1px solid #e1e8e2', padding: '14px 0' }}><b>{item.name}</b><p className="muted">{item.address} · Capacity {item.capacity}</p><span className={`badge ${item.approvalStatus === 'approved' ? 'green' : 'pending'}`}>{item.approvalStatus}</span>{item.approvalStatus === 'rejected' && <p className="error">Admin note: {(item as any).rejectionReason || 'Please review your submission and resubmit.'}</p>}<div style={{ marginTop: 9 }}><button className="btn secondary small" onClick={() => beginEdit(item)}>Edit / resubmit</button></div></div>) : <p className="muted">No submissions yet.</p>}</div>
    </div></main></>;
}
