'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function SettingsPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [dispositions, setDispositions] = useState<any[]>([]);
  const [showRegister, setShowRegister] = useState(false);
  const [showDisposition, setShowDisposition] = useState(false);
  const [regForm, setRegForm] = useState({ email: '', password: '', firstName: '', lastName: '', role: 'AGENT' });
  const [dispForm, setDispForm] = useState({ name: '', code: '', category: 'NEUTRAL', colorHex: '#888888' });
  const [activeTab, setActiveTab] = useState('users');

  useEffect(() => {
    fetch('http://localhost:3001/auth/users').then(r => r.json()).then(d => setUsers(Array.isArray(d) ? d : [])).catch(() => {});
    fetch('http://localhost:3001/dispositions').then(r => r.json()).then(d => setDispositions(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);

  const registerUser = async () => {
    try {
      await fetch('http://localhost:3001/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regForm),
      });
      setShowRegister(false);
      setRegForm({ email: '', password: '', firstName: '', lastName: '', role: 'AGENT' });
      const res = await fetch('http://localhost:3001/auth/users');
      setUsers(await res.json());
    } catch (err) { console.error(err); }
  };

  const createDisposition = async () => {
    try {
      await fetch('http://localhost:3001/dispositions', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dispForm),
      });
      setShowDisposition(false);
      setDispForm({ name: '', code: '', category: 'NEUTRAL', colorHex: '#888888' });
      const res = await fetch('http://localhost:3001/dispositions');
      setDispositions(await res.json());
    } catch (err) { console.error(err); }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 12px', background: '#1a1a1a', border: '1px solid #333',
    borderRadius: 6, color: '#e0e0e0', fontSize: 13, outline: 'none',
  };

  const tabStyle = (tab: string): React.CSSProperties => ({
    padding: '10px 20px', background: activeTab === tab ? '#222' : 'transparent',
    color: activeTab === tab ? '#fff' : '#666', border: '1px solid',
    borderColor: activeTab === tab ? '#333' : 'transparent',
    borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', letterSpacing: 1,
  });

  const roleColors: Record<string, string> = {
    ADMIN: '#ef4444', MANAGER: '#f97316', SUPERVISOR: '#fbbf24', TEAM_LEAD: '#60a5fa', AGENT: '#888', QA: '#a78bfa', VIEWER: '#555',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#e0e0e0', fontFamily: "'Inter', sans-serif" }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 32px', borderBottom: '1px solid #222', background: '#111' }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, letterSpacing: 2, color: '#fff' }}>PROJECT ALPHA</h1>
        <nav style={{ display: 'flex', gap: 24, fontSize: 13, fontWeight: 500, letterSpacing: 1 }}>
          <Link href="/" style={{ color: '#888', textDecoration: 'none' }}>DASHBOARD</Link>
          <Link href="/leads" style={{ color: '#888', textDecoration: 'none' }}>LEADS</Link>
          <Link href="/campaigns" style={{ color: '#888', textDecoration: 'none' }}>CAMPAIGNS</Link>
          <Link href="/analytics" style={{ color: '#888', textDecoration: 'none' }}>ANALYTICS</Link>
          <Link href="/settings" style={{ color: '#fff', textDecoration: 'none', borderBottom: '2px solid #fff', paddingBottom: 4 }}>SETTINGS</Link>
        </nav>
      </header>

      <main style={{ padding: '32px' }}>
        <h2 style={{ fontSize: 24, fontWeight: 600, marginBottom: 24, color: '#fff' }}>Settings</h2>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          <button onClick={() => setActiveTab('users')} style={tabStyle('users')}>USERS & RBAC</button>
          <button onClick={() => setActiveTab('dispositions')} style={tabStyle('dispositions')}>DISPOSITIONS</button>
          <button onClick={() => setActiveTab('telephony')} style={tabStyle('telephony')}>TELEPHONY</button>
          <button onClick={() => setActiveTab('automation')} style={tabStyle('automation')}>AUTOMATION</button>
        </div>

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div style={{ background: '#111', border: '1px solid #222', borderRadius: 8, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: '#fff', letterSpacing: 1 }}>TEAM MEMBERS</h3>
              <button onClick={() => setShowRegister(!showRegister)} style={{ padding: '8px 16px', background: '#fff', color: '#000', border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>+ ADD USER</button>
            </div>

            {showRegister && (
              <div style={{ background: '#1a1a1a', borderRadius: 8, padding: 20, marginBottom: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <input style={inputStyle} placeholder="First Name" value={regForm.firstName} onChange={e => setRegForm({ ...regForm, firstName: e.target.value })} />
                  <input style={inputStyle} placeholder="Last Name" value={regForm.lastName} onChange={e => setRegForm({ ...regForm, lastName: e.target.value })} />
                  <input style={inputStyle} placeholder="Email" value={regForm.email} onChange={e => setRegForm({ ...regForm, email: e.target.value })} />
                  <input style={inputStyle} placeholder="Password" type="password" value={regForm.password} onChange={e => setRegForm({ ...regForm, password: e.target.value })} />
                  <select style={inputStyle} value={regForm.role} onChange={e => setRegForm({ ...regForm, role: e.target.value })}>
                    <option value="ADMIN">Admin</option>
                    <option value="MANAGER">Manager</option>
                    <option value="SUPERVISOR">Supervisor</option>
                    <option value="TEAM_LEAD">Team Lead</option>
                    <option value="AGENT">Agent</option>
                    <option value="QA">QA</option>
                    <option value="VIEWER">Viewer</option>
                  </select>
                  <button onClick={registerUser} style={{ padding: '10px', background: '#fff', color: '#000', border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>REGISTER</button>
                </div>
              </div>
            )}

            {users.length === 0 ? (
              <p style={{ color: '#555', fontSize: 13, padding: 16 }}>No users registered yet.</p>
            ) : (
              <table style={{ width: '100%', fontSize: 13 }}>
                <thead><tr style={{ color: '#666', borderBottom: '1px solid #222' }}>
                  <th style={{ textAlign: 'left', padding: '8px 0', fontWeight: 500 }}>Name</th>
                  <th style={{ textAlign: 'left', padding: '8px 0', fontWeight: 500 }}>Email</th>
                  <th style={{ textAlign: 'left', padding: '8px 0', fontWeight: 500 }}>Role</th>
                  <th style={{ textAlign: 'left', padding: '8px 0', fontWeight: 500 }}>Status</th>
                </tr></thead>
                <tbody>
                  {users.map((u: any) => (
                    <tr key={u.id} style={{ borderBottom: '1px solid #1a1a1a' }}>
                      <td style={{ padding: '10px 0', color: '#e0e0e0' }}>{u.firstName} {u.lastName}</td>
                      <td style={{ padding: '10px 0', color: '#888' }}>{u.email}</td>
                      <td style={{ padding: '10px 0' }}>
                        <span style={{ fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 4, color: roleColors[u.role] || '#888', background: '#1a1a1a', letterSpacing: 1 }}>{u.role}</span>
                      </td>
                      <td style={{ padding: '10px 0' }}>
                        <span style={{ fontSize: 10, color: u.isActive ? '#4ade80' : '#ef4444' }}>{u.isActive ? '● Active' : '● Inactive'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Dispositions Tab */}
        {activeTab === 'dispositions' && (
          <div style={{ background: '#111', border: '1px solid #222', borderRadius: 8, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: '#fff', letterSpacing: 1 }}>DISPOSITION CODES</h3>
              <button onClick={() => setShowDisposition(!showDisposition)} style={{ padding: '8px 16px', background: '#fff', color: '#000', border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>+ ADD DISPOSITION</button>
            </div>

            {showDisposition && (
              <div style={{ background: '#1a1a1a', borderRadius: 8, padding: 20, marginBottom: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12 }}>
                  <input style={inputStyle} placeholder="Name (e.g. Interested)" value={dispForm.name} onChange={e => setDispForm({ ...dispForm, name: e.target.value })} />
                  <input style={inputStyle} placeholder="Code (e.g. INTERESTED)" value={dispForm.code} onChange={e => setDispForm({ ...dispForm, code: e.target.value })} />
                  <select style={inputStyle} value={dispForm.category} onChange={e => setDispForm({ ...dispForm, category: e.target.value })}>
                    <option value="POSITIVE">Positive</option><option value="NEGATIVE">Negative</option>
                    <option value="NEUTRAL">Neutral</option><option value="CALLBACK">Callback</option><option value="DNC">DNC</option>
                  </select>
                  <button onClick={createDisposition} style={{ padding: '10px', background: '#fff', color: '#000', border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>CREATE</button>
                </div>
              </div>
            )}

            {dispositions.length === 0 ? (
              <p style={{ color: '#555', fontSize: 13, padding: 16 }}>No dispositions configured.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
                {dispositions.map((d: any) => (
                  <div key={d.id} style={{ padding: '14px', background: '#1a1a1a', borderRadius: 6, borderLeft: `3px solid ${d.colorHex}` }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#e0e0e0' }}>{d.name}</div>
                    <div style={{ fontSize: 11, color: '#666', marginTop: 4, fontFamily: "'JetBrains Mono', monospace" }}>{d.code}</div>
                    <div style={{ fontSize: 10, color: '#555', marginTop: 4, letterSpacing: 1 }}>{d.category}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Telephony Tab */}
        {activeTab === 'telephony' && (
          <div style={{ background: '#111', border: '1px solid #222', borderRadius: 8, padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 16, letterSpacing: 1 }}>TELEPHONY CONFIGURATION</h3>
            <div style={{ display: 'grid', gap: 16 }}>
              {[
                { label: 'Asterisk PBX', desc: 'Self-hosted SIP proxy for calls', port: '5060', status: 'Docker Ready', cmd: 'docker-compose up asterisk' },
                { label: 'SIP.js WebRTC', desc: 'Browser-based softphone integration', port: 'N/A', status: 'Code Ready', cmd: 'Integrated in frontend' },
                { label: 'Call Recordings', desc: 'Local storage in Docker volume', port: 'N/A', status: 'Volume Configured', cmd: 'call_recordings volume' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: '#1a1a1a', borderRadius: 6 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#e0e0e0' }}>{item.label}</div>
                    <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>{item.desc}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: 10, fontWeight: 600, padding: '4px 10px', borderRadius: 4, background: '#2a2a1a', color: '#fbbf24', letterSpacing: 1 }}>{item.status}</span>
                    <div style={{ fontSize: 10, color: '#555', marginTop: 6, fontFamily: "'JetBrains Mono', monospace" }}>{item.cmd}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Automation Tab */}
        {activeTab === 'automation' && (
          <div style={{ background: '#111', border: '1px solid #222', borderRadius: 8, padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 16, letterSpacing: 1 }}>AUTOMATION & WORKFLOWS</h3>
            <div style={{ display: 'grid', gap: 16 }}>
              {[
                { label: 'n8n Workflow Engine', desc: 'Visual automation builder', port: '5678', url: 'http://localhost:5678', status: 'Docker Ready' },
                { label: 'Meilisearch', desc: 'Full-text search engine for leads & contacts', port: '7700', url: 'http://localhost:7700', status: 'Docker Ready' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: '#1a1a1a', borderRadius: 6 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#e0e0e0' }}>{item.label}</div>
                    <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>{item.desc}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: 10, fontWeight: 600, padding: '4px 10px', borderRadius: 4, background: '#2a2a1a', color: '#fbbf24', letterSpacing: 1 }}>{item.status}</span>
                    <div style={{ fontSize: 10, color: '#555', marginTop: 6, fontFamily: "'JetBrains Mono', monospace" }}>:{item.port}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
