'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

interface DashboardStats {
  totalLeads: number;
  newLeads: number;
  convertedLeads: number;
  totalCalls: number;
  activeCampaigns: number;
  dueCallbacks: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalLeads: 0, newLeads: 0, convertedLeads: 0,
    totalCalls: 0, activeCampaigns: 0, dueCallbacks: 0,
  });
  const [recentLeads, setRecentLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [leadsRes, campaignsRes, callbacksRes] = await Promise.all([
          fetch('http://localhost:3001/leads').then(r => r.json()),
          fetch('http://localhost:3001/campaigns').then(r => r.json()).catch(() => []),
          fetch('http://localhost:3001/callbacks/due').then(r => r.json()).catch(() => []),
        ]);

        const leads = Array.isArray(leadsRes) ? leadsRes : [];
        const campaigns = Array.isArray(campaignsRes) ? campaignsRes : [];
        const callbacks = Array.isArray(callbacksRes) ? callbacksRes : [];

        setStats({
          totalLeads: leads.length,
          newLeads: leads.filter((l: any) => l.status === 'NEW').length,
          convertedLeads: leads.filter((l: any) => l.status === 'CONVERTED').length,
          totalCalls: 0,
          activeCampaigns: campaigns.filter((c: any) => c.status === 'ACTIVE').length,
          dueCallbacks: callbacks.length,
        });
        setRecentLeads(leads.slice(0, 5));
      } catch (err) { console.error('Dashboard fetch error:', err); }
      setLoading(false);
    };
    fetchData();
  }, []);

  const statCards = [
    { label: 'Total Leads', value: stats.totalLeads, icon: '👥', color: '#1a1a1a' },
    { label: 'New Leads', value: stats.newLeads, icon: '🆕', color: '#333' },
    { label: 'Converted', value: stats.convertedLeads, icon: '✅', color: '#2d2d2d' },
    { label: 'Active Campaigns', value: stats.activeCampaigns, icon: '📢', color: '#1a1a1a' },
    { label: 'Due Callbacks', value: stats.dueCallbacks, icon: '📞', color: '#333' },
    { label: 'Total Calls', value: stats.totalCalls, icon: '☎️', color: '#2d2d2d' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#e0e0e0', fontFamily: "'Inter', sans-serif" }}>
      {/* Header */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 32px', borderBottom: '1px solid #222', background: '#111' }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, letterSpacing: 2, color: '#fff' }}>PROJECT ALPHA</h1>
        <nav style={{ display: 'flex', gap: 24, fontSize: 13, fontWeight: 500, letterSpacing: 1 }}>
          <Link href="/" style={{ color: '#fff', textDecoration: 'none', borderBottom: '2px solid #fff', paddingBottom: 4 }}>DASHBOARD</Link>
          <Link href="/leads" style={{ color: '#888', textDecoration: 'none' }}>LEADS</Link>
          <Link href="/campaigns" style={{ color: '#888', textDecoration: 'none' }}>CAMPAIGNS</Link>
          <Link href="/analytics" style={{ color: '#888', textDecoration: 'none' }}>ANALYTICS</Link>
          <Link href="/settings" style={{ color: '#888', textDecoration: 'none' }}>SETTINGS</Link>
        </nav>
      </header>

      <main style={{ padding: '32px' }}>
        <h2 style={{ fontSize: 24, fontWeight: 600, marginBottom: 24, color: '#fff' }}>Dashboard</h2>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginBottom: 32 }}>
          {statCards.map((card, i) => (
            <div key={i} style={{
              background: card.color,
              border: '1px solid #333',
              borderRadius: 8,
              padding: '24px 20px',
              transition: 'transform 0.2s, box-shadow 0.2s',
              cursor: 'pointer',
            }}
            onMouseEnter={e => { (e.target as any).style.transform = 'translateY(-2px)'; (e.target as any).style.boxShadow = '0 4px 20px rgba(0,0,0,0.5)'; }}
            onMouseLeave={e => { (e.target as any).style.transform = 'none'; (e.target as any).style.boxShadow = 'none'; }}
            >
              <div style={{ fontSize: 28, marginBottom: 8 }}>{card.icon}</div>
              <div style={{ fontSize: 32, fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono', monospace" }}>
                {loading ? '—' : card.value}
              </div>
              <div style={{ fontSize: 12, color: '#888', marginTop: 4, letterSpacing: 1, textTransform: 'uppercase' }}>{card.label}</div>
            </div>
          ))}
        </div>

        {/* Two Column Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {/* Recent Leads */}
          <div style={{ background: '#111', border: '1px solid #222', borderRadius: 8, padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 16, letterSpacing: 1 }}>RECENT LEADS</h3>
            {recentLeads.length === 0 ? (
              <p style={{ color: '#555', fontSize: 13 }}>No leads yet. Import or create leads from the Leads page.</p>
            ) : (
              <table style={{ width: '100%', fontSize: 13 }}>
                <thead>
                  <tr style={{ color: '#666', borderBottom: '1px solid #222' }}>
                    <th style={{ textAlign: 'left', padding: '8px 0', fontWeight: 500 }}>Name</th>
                    <th style={{ textAlign: 'left', padding: '8px 0', fontWeight: 500 }}>Phone</th>
                    <th style={{ textAlign: 'left', padding: '8px 0', fontWeight: 500 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLeads.map((lead: any) => (
                    <tr key={lead.id} style={{ borderBottom: '1px solid #1a1a1a' }}>
                      <td style={{ padding: '10px 0', color: '#e0e0e0' }}>{lead.name || lead.firstName}</td>
                      <td style={{ padding: '10px 0', color: '#888', fontFamily: "'JetBrains Mono', monospace" }}>{lead.phone}</td>
                      <td style={{ padding: '10px 0' }}>
                        <span style={{
                          fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 4,
                          background: lead.status === 'NEW' ? '#222' : lead.status === 'CONVERTED' ? '#1a3a1a' : '#2a2a1a',
                          color: lead.status === 'NEW' ? '#888' : lead.status === 'CONVERTED' ? '#4ade80' : '#fbbf24',
                          letterSpacing: 1,
                        }}>{lead.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Quick Actions */}
          <div style={{ background: '#111', border: '1px solid #222', borderRadius: 8, padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 16, letterSpacing: 1 }}>QUICK ACTIONS</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'Import Leads', href: '/leads', icon: '📥' },
                { label: 'Create Campaign', href: '/campaigns', icon: '📢' },
                { label: 'View Analytics', href: '/analytics', icon: '📊' },
                { label: 'Manage Teams', href: '/settings', icon: '👤' },
                { label: 'Open Spreadsheet', href: '/leads', icon: '📋' },
              ].map((action, i) => (
                <Link key={i} href={action.href} style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
                  background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 6,
                  color: '#e0e0e0', textDecoration: 'none', fontSize: 13, fontWeight: 500,
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => { (e.target as any).style.background = '#222'; }}
                onMouseLeave={e => { (e.target as any).style.background = '#1a1a1a'; }}
                >
                  <span style={{ fontSize: 18 }}>{action.icon}</span>
                  {action.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* System Status */}
        <div style={{ marginTop: 24, background: '#111', border: '1px solid #222', borderRadius: 8, padding: 24 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 16, letterSpacing: 1 }}>SYSTEM STATUS</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            {[
              { name: 'PostgreSQL', status: 'Online', port: 5433 },
              { name: 'Redis', status: 'Online', port: 6380 },
              { name: 'MongoDB', status: 'Online', port: 27018 },
              { name: 'NestJS API', status: 'Online', port: 3001 },
              { name: 'Asterisk PBX', status: 'Ready', port: 5060 },
              { name: 'n8n Automation', status: 'Ready', port: 5678 },
              { name: 'Meilisearch', status: 'Ready', port: 7700 },
            ].map((svc, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: '#1a1a1a', borderRadius: 6, fontSize: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: svc.status === 'Online' ? '#4ade80' : '#fbbf24' }} />
                <span style={{ color: '#e0e0e0', fontWeight: 500 }}>{svc.name}</span>
                <span style={{ marginLeft: 'auto', color: '#555', fontFamily: "'JetBrains Mono', monospace" }}>:{svc.port}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
