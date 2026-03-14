"use client";

import { useState, useEffect } from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';

export default function SupervisorDashboard() {
  const { data: agentPerformance } = useSWR('/reports/agent-performance', fetcher, { refreshInterval: 5000 });
  const { data: leadFunnel } = useSWR('/reports/lead-funnel', fetcher, { refreshInterval: 10000 });
  
  const stats = [
    { label: "ACTIVE AGENTS", value: "48", trend: "+12%", status: "OPTIMAL" },
    { label: "LIVE CALLS", value: "32", trend: "HIGH", status: "PEAK" },
    { label: "QUEUE LENGTH", value: "14", trend: "-5%", status: "STABLE" },
    { label: "CONVERSION RATE", value: "4.2%", trend: "+0.8%", status: "TARGET" },
  ];

  const agentColumns = ["AGENT", "STATUS", "DAILY CALLS", "TALK TIME", "CONV %", "HEALTH"];

  return (
    <div className="min-h-screen bg-white text-black font-sans p-6">
      {/* Header */}
      <div className="flex justify-between items-end border-b-2 border-black pb-4 mb-8">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase italic">Supervisor Command</h1>
          <p className="text-[10px] font-bold tracking-[0.3em] text-zinc-400 mt-1 uppercase">Real-time Alpha Intelligence Hub</p>
        </div>
        <div className="flex space-x-4 h-10">
          <div className="border border-zinc-200 px-4 flex items-center bg-zinc-50">
             <span className="text-[10px] font-black tracking-widest uppercase">System: <span className="text-green-600">Secure</span></span>
          </div>
          <button className="bg-black text-white px-6 text-[10px] font-bold uppercase tracking-widest hover:bg-zinc-800 transition-colors">Broadcast Alert</button>
        </div>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {stats.map((s, i) => (
          <div key={i} className="border border-zinc-300 p-6 relative overflow-hidden group hover:border-black transition-all">
             <div className="absolute top-0 right-0 w-16 h-16 bg-zinc-50 -mr-8 -mt-8 rotate-45 group-hover:bg-black transition-colors"></div>
             <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">{s.label}</p>
             <div className="flex items-baseline space-x-2">
                <span className="text-4xl font-black tabular-nums">{s.value}</span>
                <span className="text-[10px] font-bold text-green-600">{s.trend}</span>
             </div>
             <div className="mt-4 flex items-center space-x-2">
                <div className="w-2 h-2 bg-black rounded-full animate-pulse"></div>
                <span className="text-[9px] font-bold uppercase tracking-widest">{s.status}</span>
             </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Agent Table */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
             <h2 className="text-lg font-black uppercase tracking-tight">Agent Performance Monitoring</h2>
             <button className="text-[10px] font-bold underline uppercase tracking-widest">View Full Roster</button>
          </div>
          <div className="border border-black overflow-hidden bg-white shadow-[8px_8px_0_rgba(0,0,0,0.05)]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-black text-white">
                  {agentColumns.map(c => (
                    <th key={c} className="p-3 text-[10px] font-black uppercase tracking-widest">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(agentPerformance || Array(8).fill({})).map((agent, i) => (
                  <tr key={i} className="border-b border-zinc-100 hover:bg-zinc-50 transition-colors group">
                    <td className="p-3 text-[12px] font-bold uppercase">{agent.agentName || "Agent Alpha-" + (i+1)}</td>
                    <td className="p-3">
                       <span className={`text-[9px] font-black px-2 py-0.5 border ${i % 3 === 0 ? 'bg-green-100 border-green-200 text-green-700' : 'bg-zinc-100 border-zinc-200 text-zinc-600'}`}>
                          {i % 3 === 0 ? 'ACTIVE_CALL' : 'IDLE'}
                       </span>
                    </td>
                    <td className="p-3 text-[12px] font-mono font-bold">{agent.calls || 45 + i}</td>
                    <td className="p-3 text-[12px] font-mono">{agent.avgTalkTime ? `${Math.floor(agent.avgTalkTime / 60)}m ${agent.avgTalkTime % 60}s` : '04m 12s'}</td>
                    <td className="p-3 text-[12px] font-mono font-black">{agent.conversionRate ? agent.conversionRate.toFixed(1) + '%' : '3.2%'}</td>
                    <td className="p-3">
                       <div className="w-24 h-1.5 bg-zinc-100 flex overflow-hidden">
                          <div className="bg-black h-full" style={{ width: `${80 + (i*2)}%` }}></div>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Live Insights */}
        <div className="space-y-8">
           <div className="border border-zinc-300 p-6 bg-zinc-50">
              <h3 className="text-sm font-black uppercase tracking-widest mb-6 border-l-4 border-black pl-3">Live Call Distribution</h3>
              <div className="h-48">
                 <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={leadFunnel || []}>
                       <Bar dataKey="count" fill="#000" radius={[2, 2, 0, 0]} />
                       <XAxis dataKey="status" hide />
                       <Tooltip cursor={{fill: '#f4f4f5'}} contentStyle={{ borderRadius: '0', border: '2px solid #000', textTransform: 'uppercase', fontSize: '10px', fontWeight: 'bold' }} />
                    </BarChart>
                 </ResponsiveContainer>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4">
                 <div className="border-t border-zinc-200 pt-2">
                    <p className="text-[9px] font-black text-zinc-400 uppercase">Incoming</p>
                    <p className="text-xl font-black">2.4k</p>
                 </div>
                 <div className="border-t border-zinc-200 pt-2">
                    <p className="text-[9px] font-black text-zinc-400 uppercase">Handled</p>
                    <p className="text-xl font-black">2.1k</p>
                 </div>
              </div>
           </div>

           <div className="border border-black p-6 bg-black text-white relative">
              <h3 className="text-sm font-black uppercase tracking-widest mb-4">Urgent Alerts</h3>
              <div className="space-y-3">
                 {[
                   "Queue exceeded 10m limit @ Sector-7",
                   "Agent 402 - excessive duration (+45m)",
                   "SIP Trunk B - Latency spike detected"
                 ].map((alert, i) => (
                   <div key={i} className="flex items-start space-x-3 text-[11px] font-bold group">
                      <span className="text-red-500 animate-pulse">●</span>
                      <p className="uppercase tracking-wide leading-tight group-hover:text-zinc-400 transition-colors">{alert}</p>
                   </div>
                 ))}
              </div>
              <button className="w-full mt-6 border border-zinc-600 py-2 text-[9px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all">Clear All Alerts</button>
           </div>
        </div>
      </div>
    </div>
  );
}
