'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function AnalyticsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:3001/leads').then(r => r.json()).then(d => { setLeads(Array.isArray(d) ? d : []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const statusCounts = leads.reduce((acc: any, l: any) => { acc[l.status] = (acc[l.status] || 0) + 1; return acc; }, {});
  const sourceCounts = leads.reduce((acc: any, l: any) => { const s = l.source || 'Unknown'; acc[s] = (acc[s] || 0) + 1; return acc; }, {});
  const totalLeads = leads.length;

  const barColors: Record<string, string> = {
    NEW: '#e0e0e0', CONTACTED: '#a0a0a0', INTERESTED: '#fbbf24', FOLLOW_UP: '#60a5fa',
    NEGOTIATION: '#f97316', CONVERTED: '#4ade80', LOST: '#ef4444', DNC: '#888',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#e0e0e0', fontFamily: "'Inter', sans-serif" }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 32px', borderBottom: '1px solid #222', background: '#111' }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, letterSpacing: 2, color: '#fff' }}>PROJECT ALPHA</h1>
        <nav style={{ display: 'flex', gap: 24, fontSize: 13, fontWeight: 500, letterSpacing: 1 }}>
          <Link href="/" style={{ color: '#888', textDecoration: 'none' }}>DASHBOARD</Link>
          <Link href="/leads" style={{ color: '#888', textDecoration: 'none' }}>LEADS</Link>
          <Link href="/campaigns" style={{ color: '#888', textDecoration: 'none' }}>CAMPAIGNS</Link>
          <Link href="/analytics" style={{ color: '#fff', textDecoration: 'none', borderBottom: '2px solid #fff', paddingBottom: 4 }}>ANALYTICS</Link>
          <Link href="/settings" style={{ color: '#888', textDecoration: 'none' }}>SETTINGS</Link>
        </nav>
      </header>

      <main style={{ padding: '32px' }}>
        <h2 style={{ fontSize: 24, fontWeight: 600, marginBottom: 24, color: '#fff' }}>Analytics</h2>

        {loading ? <div style={{ textAlign: 'center', padding: 48, color: '#555' }}>Loading...</div> : (
          <div style={{ display: 'grid', gap: 24 }}>
            {/* Lead Funnel */}
            <div style={{ background: '#111', border: '1px solid #222', borderRadius: 8, padding: 24 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 20, letterSpacing: 1 }}>LEAD STATUS FUNNEL</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {Object.entries(statusCounts).sort(([,a]: any,[,b]: any) => b - a).map(([status, count]: any) => (
                  <div key={status} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ width: 100, fontSize: 11, color: '#888', letterSpacing: 1, textAlign: 'right' }}>{status}</span>
                    <div style={{ flex: 1, height: 28, background: '#1a1a1a', borderRadius: 4, overflow: 'hidden', position: 'relative' }}>
                      <div style={{
                        width: `${(count / totalLeads) * 100}%`, height: '100%',
                        background: barColors[status] || '#666', borderRadius: 4,
                        transition: 'width 0.6s ease',
                        minWidth: count > 0 ? 32 : 0,
                      }} />
                      <span style={{ position: 'absolute', right: 8, top: 6, fontSize: 11, fontWeight: 600, color: '#fff', fontFamily: "'JetBrains Mono', monospace" }}>{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              {/* Lead Sources */}
              <div style={{ background: '#111', border: '1px solid #222', borderRadius: 8, padding: 24 }}>
                <h3 style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 20, letterSpacing: 1 }}>LEAD SOURCES</h3>
                {Object.entries(sourceCounts).map(([source, count]: any) => (
                  <div key={source} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #1a1a1a' }}>
                    <span style={{ fontSize: 13, color: '#e0e0e0' }}>{source}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#fff', fontFamily: "'JetBrains Mono', monospace" }}>{count}</span>
                  </div>
                ))}
              </div>

              {/* KPIs */}
              <div style={{ background: '#111', border: '1px solid #222', borderRadius: 8, padding: 24 }}>
                <h3 style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 20, letterSpacing: 1 }}>KEY METRICS</h3>
                {[
                  { label: 'Total Leads', value: totalLeads },
                  { label: 'Conversion Rate', value: totalLeads > 0 ? ((statusCounts['CONVERTED'] || 0) / totalLeads * 100).toFixed(1) + '%' : '0%' },
                  { label: 'Active Pipeline', value: (statusCounts['INTERESTED'] || 0) + (statusCounts['NEGOTIATION'] || 0) + (statusCounts['FOLLOW_UP'] || 0) },
                  { label: 'Lost', value: statusCounts['LOST'] || 0 },
                  { label: 'DNC Flagged', value: statusCounts['DNC'] || 0 },
                ].map((kpi, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #1a1a1a' }}>
                    <span style={{ fontSize: 13, color: '#888' }}>{kpi.label}</span>
                    <span style={{ fontSize: 18, fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono', monospace" }}>{kpi.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
