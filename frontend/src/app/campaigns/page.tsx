'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Campaign {
  id: string;
  name: string;
  description?: string;
  type: string;
  dialerMode: string;
  status: string;
  startDate: string;
  endDate?: string;
  callingStartTime: string;
  callingEndTime: string;
  timezone: string;
  maxAttemptsPerLead: number;
  _count?: { leads: number; calls: number; campaignAgents: number };
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', type: 'OUTBOUND', dialerMode: 'PREVIEW', startDate: '' });

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const res = await fetch('http://localhost:3001/campaigns');
      const data = await res.json();
      setCampaigns(Array.isArray(data) ? data : []);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const createCampaign = async () => {
    try {
      await fetch('http://localhost:3001/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, createdById: 'system' }),
      });
      setShowCreate(false);
      setForm({ name: '', description: '', type: 'OUTBOUND', dialerMode: 'PREVIEW', startDate: '' });
      fetchCampaigns();
    } catch (err) { console.error(err); }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await fetch(`http://localhost:3001/campaigns/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      fetchCampaigns();
    } catch (err) { console.error(err); }
  };

  const statusColors: Record<string, string> = {
    DRAFT: '#555', ACTIVE: '#4ade80', PAUSED: '#fbbf24', COMPLETED: '#60a5fa', ARCHIVED: '#888',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 12px', background: '#1a1a1a', border: '1px solid #333',
    borderRadius: 6, color: '#e0e0e0', fontSize: 13, fontFamily: "'Inter', sans-serif",
    outline: 'none',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#e0e0e0', fontFamily: "'Inter', sans-serif" }}>
      {/* Header */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 32px', borderBottom: '1px solid #222', background: '#111' }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, letterSpacing: 2, color: '#fff' }}>PROJECT ALPHA</h1>
        <nav style={{ display: 'flex', gap: 24, fontSize: 13, fontWeight: 500, letterSpacing: 1 }}>
          <Link href="/" style={{ color: '#888', textDecoration: 'none' }}>DASHBOARD</Link>
          <Link href="/leads" style={{ color: '#888', textDecoration: 'none' }}>LEADS</Link>
          <Link href="/campaigns" style={{ color: '#fff', textDecoration: 'none', borderBottom: '2px solid #fff', paddingBottom: 4 }}>CAMPAIGNS</Link>
          <Link href="/analytics" style={{ color: '#888', textDecoration: 'none' }}>ANALYTICS</Link>
          <Link href="/settings" style={{ color: '#888', textDecoration: 'none' }}>SETTINGS</Link>
        </nav>
      </header>

      <main style={{ padding: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <h2 style={{ fontSize: 24, fontWeight: 600, color: '#fff' }}>Campaigns</h2>
          <button onClick={() => setShowCreate(!showCreate)} style={{
            padding: '10px 20px', background: '#fff', color: '#000', border: 'none',
            borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer', letterSpacing: 1,
          }}>+ NEW CAMPAIGN</button>
        </div>

        {/* Create Form */}
        {showCreate && (
          <div style={{ background: '#111', border: '1px solid #333', borderRadius: 8, padding: 24, marginBottom: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 16 }}>Create Campaign</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ fontSize: 11, color: '#888', display: 'block', marginBottom: 6, letterSpacing: 1 }}>NAME</label>
                <input style={inputStyle} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Campaign name..." />
              </div>
              <div>
                <label style={{ fontSize: 11, color: '#888', display: 'block', marginBottom: 6, letterSpacing: 1 }}>START DATE</label>
                <input type="date" style={inputStyle} value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: 11, color: '#888', display: 'block', marginBottom: 6, letterSpacing: 1 }}>TYPE</label>
                <select style={inputStyle} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  <option value="OUTBOUND">Outbound</option>
                  <option value="INBOUND">Inbound</option>
                  <option value="BLENDED">Blended</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11, color: '#888', display: 'block', marginBottom: 6, letterSpacing: 1 }}>DIALER MODE</label>
                <select style={inputStyle} value={form.dialerMode} onChange={e => setForm({ ...form, dialerMode: e.target.value })}>
                  <option value="PREVIEW">Preview</option>
                  <option value="PROGRESSIVE">Progressive</option>
                  <option value="PREDICTIVE">Predictive</option>
                  <option value="POWER">Power</option>
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ fontSize: 11, color: '#888', display: 'block', marginBottom: 6, letterSpacing: 1 }}>DESCRIPTION</label>
                <textarea style={{ ...inputStyle, height: 80, resize: 'none' }} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Campaign goal..." />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
              <button onClick={createCampaign} style={{ padding: '10px 24px', background: '#fff', color: '#000', border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>CREATE</button>
              <button onClick={() => setShowCreate(false)} style={{ padding: '10px 24px', background: 'transparent', color: '#888', border: '1px solid #333', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>CANCEL</button>
            </div>
          </div>
        )}

        {/* Campaigns List */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 48, color: '#555' }}>Loading campaigns...</div>
        ) : campaigns.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 48, background: '#111', border: '1px solid #222', borderRadius: 8 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📢</div>
            <div style={{ color: '#888', fontSize: 14 }}>No campaigns yet. Click "+ NEW CAMPAIGN" to get started.</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {campaigns.map(c => (
              <div key={c.id} style={{ background: '#111', border: '1px solid #222', borderRadius: 8, padding: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 600, color: '#fff', marginBottom: 4 }}>{c.name}</h3>
                    {c.description && <p style={{ fontSize: 12, color: '#888' }}>{c.description}</p>}
                  </div>
                  <span style={{
                    fontSize: 10, fontWeight: 600, padding: '4px 10px', borderRadius: 4, letterSpacing: 1,
                    background: '#1a1a1a', color: statusColors[c.status] || '#888', border: `1px solid ${statusColors[c.status] || '#333'}44`,
                  }}>{c.status}</span>
                </div>
                <div style={{ display: 'flex', gap: 24, fontSize: 12, color: '#666', marginBottom: 12 }}>
                  <span>📅 {new Date(c.startDate).toLocaleDateString()}</span>
                  <span>📋 {c.type}</span>
                  <span>📞 {c.dialerMode}</span>
                  <span>🕐 {c.callingStartTime} — {c.callingEndTime}</span>
                  {c._count && <span>👥 {c._count.leads} leads</span>}
                  {c._count && <span>📞 {c._count.calls} calls</span>}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {c.status === 'DRAFT' && <button onClick={() => updateStatus(c.id, 'ACTIVE')} style={{ padding: '6px 14px', background: '#1a3a1a', color: '#4ade80', border: '1px solid #4ade8044', borderRadius: 4, fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>ACTIVATE</button>}
                  {c.status === 'ACTIVE' && <button onClick={() => updateStatus(c.id, 'PAUSED')} style={{ padding: '6px 14px', background: '#2a2a1a', color: '#fbbf24', border: '1px solid #fbbf2444', borderRadius: 4, fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>PAUSE</button>}
                  {c.status === 'PAUSED' && <button onClick={() => updateStatus(c.id, 'ACTIVE')} style={{ padding: '6px 14px', background: '#1a3a1a', color: '#4ade80', border: '1px solid #4ade8044', borderRadius: 4, fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>RESUME</button>}
                  {(c.status === 'ACTIVE' || c.status === 'PAUSED') && <button onClick={() => updateStatus(c.id, 'COMPLETED')} style={{ padding: '6px 14px', background: '#1a283a', color: '#60a5fa', border: '1px solid #60a5fa44', borderRadius: 4, fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>COMPLETE</button>}
                  <button onClick={() => updateStatus(c.id, 'ARCHIVED')} style={{ padding: '6px 14px', background: 'transparent', color: '#555', border: '1px solid #333', borderRadius: 4, fontSize: 11, cursor: 'pointer' }}>ARCHIVE</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
