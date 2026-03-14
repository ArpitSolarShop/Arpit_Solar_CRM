"use client";

import { useEffect, useState } from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/api";
import Link from "next/link";

export default function ReportsPage() {
  const { data: funnel } = useSWR("/reports/lead-funnel", fetcher);
  const { data: sources } = useSWR("/reports/source-analysis", fetcher);
  const { data: performance } = useSWR("/reports/agent-performance", fetcher);
  const { data: volume } = useSWR("/reports/daily-call-volume", fetcher);

  const [activeTab, setActiveTab] = useState("OVERVIEW");

  return (
    <div className="min-h-screen bg-white text-black font-mono flex flex-col pt-20">
      {/* Header */}
      <div className="px-10 py-6 border-b border-zinc-200 flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase">Intelligence Center</h1>
          <p className="text-[10px] font-bold text-zinc-400 tracking-[0.3em] mt-2">PROJECT ALPHA // ANALYTICS ENGINE</p>
        </div>
        <div className="flex space-x-8">
            <button 
              onClick={() => setActiveTab("OVERVIEW")}
              className={`text-xs font-black tracking-widest uppercase transition-colors ${activeTab === 'OVERVIEW' ? 'text-black border-b-2 border-black pb-1' : 'text-zinc-300 hover:text-black'}`}
            >
              Overview
            </button>
            <button 
              onClick={() => setActiveTab("AGENTS")}
              className={`text-xs font-black tracking-widest uppercase transition-colors ${activeTab === 'AGENTS' ? 'text-black border-b-2 border-black pb-1' : 'text-zinc-300 hover:text-black'}`}
            >
              Agent Performance
            </button>
            <button 
              onClick={() => setActiveTab("VOLUME")}
              className={`text-xs font-black tracking-widest uppercase transition-colors ${activeTab === 'VOLUME' ? 'text-black border-b-2 border-black pb-1' : 'text-zinc-300 hover:text-black'}`}
            >
              Call Volume
            </button>
        </div>
      </div>

      <main className="p-10 flex-grow">
        {activeTab === "OVERVIEW" && (
          <div className="grid grid-cols-12 gap-10">
            {/* Funnel Chart */}
            <div className="col-span-12 lg:col-span-7 bg-zinc-50 border border-zinc-200 p-8">
               <h3 className="text-sm font-black uppercase tracking-widest mb-8 border-l-4 border-black pl-4">Lead Funnel</h3>
               <div className="space-y-4">
                  {funnel && Object.entries(funnel.funnel).map(([status, count]: any, i) => (
                    <div key={status} className="flex items-center space-x-4">
                       <span className="w-24 text-[10px] font-bold text-zinc-500 uppercase">{status}</span>
                       <div className="flex-grow h-8 bg-zinc-200 relative">
                          <div 
                            className="h-full bg-black transition-all duration-1000" 
                            style={{ width: `${(count / funnel.total) * 100}%` }}
                          ></div>
                          <span className="absolute right-3 top-2 text-[10px] font-black text-white mix-blend-difference">{count} ({((count/funnel.total)*100).toFixed(1)}%)</span>
                       </div>
                    </div>
                  ))}
               </div>
            </div>

            {/* Source Analysis */}
            <div className="col-span-12 lg:col-span-5 bg-black text-white p-8 overflow-hidden relative">
               <div className="absolute top-[-10px] right-[-10px] text-[100px] font-black text-white/5 select-none pointer-events-none italic">SOURCES</div>
               <h3 className="text-sm font-black uppercase tracking-widest mb-8 border-l-4 border-white pl-4 relative z-10">Lead Sources</h3>
               <div className="space-y-6 relative z-10">
                  {sources && sources.map((s: any, i: number) => (
                    <div key={i} className="flex justify-between items-end border-b border-white/20 pb-2">
                       <span className="text-xs font-bold tracking-widest uppercase">{s.source}</span>
                       <span className="text-2xl font-black">{s.count}</span>
                    </div>
                  ))}
               </div>
            </div>

            {/* KPI Row */}
            <div className="col-span-12 grid grid-cols-4 gap-6">
                {[
                  { label: "Total Reach", val: funnel?.total || 0, sub: "Leads Processed" },
                  { label: "Conversion", val: funnel ? ((funnel.funnel.CONVERTED/funnel.total)*100).toFixed(1) + "%" : "0%", sub: "Efficiency Rate" },
                  { label: "Active Ops", val: performance?.length || 0, sub: "Agents Online" },
                  { label: "Stability", val: "99.9%", sub: "System Uptime" }
                ].map((kpi, i) => (
                  <div key={i} className="border-t-4 border-black pt-4">
                     <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{kpi.label}</p>
                     <p className="text-3xl font-black mt-1 leading-none">{kpi.val}</p>
                     <p className="text-[9px] font-bold text-zinc-400 mt-2 uppercase">{kpi.sub}</p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {activeTab === "AGENTS" && (
          <div className="space-y-8">
             <div className="overflow-x-auto border border-zinc-200">
                <table className="w-full text-left">
                   <thead>
                      <tr className="bg-black text-white text-[10px] font-black tracking-widest uppercase">
                         <th className="p-4">Agent Name</th>
                         <th className="p-4">Calls</th>
                         <th className="p-4">Talk Time</th>
                         <th className="p-4">Answer Rate</th>
                         <th className="p-4">Conversion</th>
                         <th className="p-4">Status</th>
                      </tr>
                   </thead>
                   <tbody className="text-[11px] font-bold">
                      {performance && performance.map((p: any, i: number) => (
                        <tr key={i} className="border-b border-zinc-100 hover:bg-zinc-50 transition-colors">
                           <td className="p-4 uppercase">{p.agent.name}</td>
                           <td className="p-4">{p.metrics.totalCalls}</td>
                           <td className="p-4">{Math.floor(p.metrics.totalTalkTime/60)}m {p.metrics.totalTalkTime%60}s</td>
                           <td className="p-4">{p.metrics.answerRate}</td>
                           <td className="p-4">{p.metrics.conversionRate}</td>
                           <td className="p-4">
                              <span className={`px-2 py-0.5 text-[9px] ${p.agent.status === 'AVAILABLE' ? 'bg-green-100 text-green-700' : 'bg-zinc-100 text-zinc-500'}`}>
                                 {p.agent.status}
                              </span>
                           </td>
                        </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        )}

        {activeTab === "VOLUME" && (
           <div className="bg-zinc-50 border border-zinc-200 p-10">
              <h3 className="text-sm font-black uppercase tracking-widest mb-10 border-l-4 border-black pl-4">30-Day Call Volume</h3>
              <div className="flex items-end space-x-2 h-64">
                 {volume && volume.map((v: any, i: number) => (
                    <div key={i} className="flex-grow flex flex-col items-center group relative">
                       <div 
                         className="w-full bg-black/10 group-hover:bg-black transition-colors" 
                         style={{ height: `${(v.total / Math.max(...volume.map((_v: any) => _v.total), 1)) * 100}%` }}
                       >
                          <div 
                            className="w-full bg-black group-hover:bg-zinc-800 transition-colors absolute bottom-0" 
                            style={{ height: `${(v.completed / Math.max(...volume.map((_v: any) => _v.total), 1)) * 100}%` }}
                          ></div>
                       </div>
                       <div className="absolute top-[-25px] opacity-0 group-hover:opacity-100 transition-opacity bg-black text-white text-[9px] px-2 py-1 pointer-events-none">
                          {v.date}: {v.completed}/{v.total}
                       </div>
                    </div>
                 ))}
              </div>
              <div className="mt-4 flex justify-between text-[9px] font-black text-zinc-400 uppercase tracking-widest">
                 <span>{volume?.[0]?.date}</span>
                 <span>{volume?.[volume?.length-1]?.date}</span>
              </div>
           </div>
        )}
      </main>

      <footer className="p-10 border-t border-zinc-200 flex justify-between items-center text-[10px] font-black tracking-widest uppercase text-zinc-400">
         <div>Alpha Analytics Node: {process.env.NEXT_PUBLIC_NODE_ID || 'ALPH-01'}</div>
         <div>© 2026 Project Alpha Intelligence</div>
      </footer>
    </div>
  );
}
