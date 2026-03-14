"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import useSWR, { mutate } from "swr";
import { io } from "socket.io-client";
import { fetcher } from "@/lib/api";
import api from "@/lib/api";
import Softphone from "@/components/Softphone";
import AIOverlay from "@/components/AIOverlay";
import CommunicationDrawer from "@/components/CommunicationDrawer";
import AddLeadDialog from "@/components/AddLeadDialog";

const SHEET_ID = "sheet-001"; // Target the Hybrid JSONB Lead Tracker

export default function LeadsRegistry() {
  const { data: sheet } = useSWR(`/sheets/${SHEET_ID}`, fetcher);
  const { data: rows } = useSWR(`/sheets/${SHEET_ID}/rows`, fetcher);

  const [activeCell, setActiveCell] = useState("B1");
  const [formulaValue, setFormulaValue] = useState("");
  const [isGridFocused, setIsGridFocused] = useState(false);
  const [editingCell, setEditingCell] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [callActive, setCallActive] = useState(false);
  const [activeLead, setActiveLead] = useState<any>(null);
  const [isCommDrawerOpen, setIsCommDrawerOpen] = useState(false);
  const [isAIOverlayOpen, setIsAIOverlayOpen] = useState(true);
  const [isAddLeadDialogOpen, setIsAddLeadDialogOpen] = useState(false);
  
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const gridContentRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLDivElement>(null);
  const cellInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const COLUMNS = sheet?.columns?.map((_: any, i: number) => String.fromCharCode(65 + i)) || [];
  const COLUMN_MAP = sheet?.columns?.reduce((acc: any, col: any, i: number) => {
    acc[String.fromCharCode(65 + i)] = col.key;
    return acc;
  }, {}) || {};
  const HEADERS = sheet?.columns?.map((col: any) => col.name) || [];

  // Real-time synchronization
  useEffect(() => {
    const socket = io("http://localhost:3001");
    socket.on("sheetUpdated", () => {
      mutate(`/sheets/${SHEET_ID}`);
      mutate(`/sheets/${SHEET_ID}/rows`);
    });
    socket.on("rowUpdated", () => mutate(`/sheets/${SHEET_ID}/rows`));
    return () => { socket.disconnect(); };
  }, []);

  const updateFormulaFromCell = useCallback((cellId: string) => {
    const col = cellId.charAt(0);
    const rowIdx = parseInt(cellId.substring(1)) - 1;
    const field = COLUMN_MAP[col];
    const rowData = rows && rows[rowIdx] ? rows[rowIdx].data : {};
    setFormulaValue(String(rowData[field] || ""));
  }, [rows, COLUMN_MAP]);

  const selectCell = useCallback((cellId: string) => {
    setActiveCell(cellId);
    updateFormulaFromCell(cellId);
    
    requestAnimationFrame(() => {
      const cell = document.getElementById(`cell-${cellId}`);
      if (cell && highlightRef.current) {
        const w = cell.offsetWidth;
        const h = cell.offsetHeight;
        const l = cell.offsetLeft;
        const t = cell.offsetTop;
        
        highlightRef.current.style.width = `${w + 6}px`;
        highlightRef.current.style.height = `${h + 6}px`;
        highlightRef.current.style.left = `${l - 3}px`;
        highlightRef.current.style.top = `${t - 3}px`;
        
        cell.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });

        const rowIdx = parseInt(cellId.substring(1)) - 1;
        if (rows && rows[rowIdx]) {
          setActiveLead({ ...rows[rowIdx].data, id: rows[rowIdx].id });
        }
      }
    });
  }, [rows, updateFormulaFromCell]);

  const startEditing = useCallback((cellId: string, initialChar?: string) => {
    const col = cellId.charAt(0);
    const rowIdx = parseInt(cellId.substring(1)) - 1;
    const field = COLUMN_MAP[col];
    const rowData = rows && rows[rowIdx] ? rows[rowIdx].data : {};

    const currentValue = String(rowData[field] || '');
    const startValue = initialChar !== undefined ? initialChar : currentValue;

    setEditingCell(cellId);
    setEditValue(startValue);
    setFormulaValue(startValue);

    setTimeout(() => cellInputRef.current?.focus(), 0);
  }, [rows, COLUMN_MAP]);

  const commitEdit = useCallback(async () => {
    if (!editingCell) return;
    const col = editingCell.charAt(0);
    const rowIdx = parseInt(editingCell.substring(1)) - 1;
    const field = COLUMN_MAP[col];
    const row = rows ? rows[rowIdx] : null;

    setEditingCell(null);
    gridContainerRef.current?.focus();

    if (row) {
      try {
        await api.patch(`/rows/${row.id}/cell`, { column: field, value: editValue });
        mutate(`/sheets/${SHEET_ID}/rows`);
      } catch (error) {
        console.error('Commit failed:', error);
      }
    }
  }, [editingCell, editValue, rows, COLUMN_MAP]);

  const moveActiveCell = (direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
    const col = activeCell.charAt(0);
    const row = parseInt(activeCell.substring(1));
    let newCol = col;
    let newRow = row;

    const colIndex = COLUMNS.indexOf(col);
    const maxRows = 100;

    if (direction === 'UP' && row > 1) newRow--;
    if (direction === 'DOWN' && row < maxRows) newRow++;
    if (direction === 'LEFT' && colIndex > 0) newCol = COLUMNS[colIndex - 1];
    if (direction === 'RIGHT' && colIndex < COLUMNS.length - 1) newCol = COLUMNS[colIndex + 1];

    const nextId = `${newCol}${newRow}`;
    selectCell(nextId);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isGridFocused) return;
      if (editingCell) {
        if (e.key === 'Escape') { e.preventDefault(); setEditingCell(null); }
        if (e.key === 'Enter') { e.preventDefault(); commitEdit(); moveActiveCell('DOWN'); }
        if (e.key === 'Tab') { e.preventDefault(); commitEdit(); moveActiveCell(e.shiftKey ? 'LEFT' : 'RIGHT'); }
        return;
      }
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Tab", "Enter"].includes(e.key)) {
        e.preventDefault();
        if (e.key === "ArrowUp") moveActiveCell('UP');
        if (e.key === "ArrowDown") moveActiveCell('DOWN');
        if (e.key === "ArrowLeft") moveActiveCell('LEFT');
        if (e.key === "ArrowRight") moveActiveCell('RIGHT');
        if (e.key === "Tab") moveActiveCell(e.shiftKey ? 'LEFT' : 'RIGHT');
        if (e.key === "Enter") moveActiveCell('DOWN');
        return;
      }
      if (e.key === 'F2') { e.preventDefault(); startEditing(activeCell); }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isGridFocused, activeCell, editingCell, commitEdit]);

  const handleFormulaUpdate = async (value: string) => {
    setFormulaValue(value);
    const col = activeCell.charAt(0);
    const rowIdx = parseInt(activeCell.substring(1)) - 1;
    const field = COLUMN_MAP[col];
    const row = rows ? rows[rowIdx] : null;

    if (row) {
      try {
        await api.patch(`/rows/${row.id}/cell`, { column: field, value });
        mutate(`/sheets/${SHEET_ID}/rows`);
      } catch (error) {
        console.error("Update failed:", error);
      }
    }
  };

  const handleCallLead = () => {
    if (activeLead) {
      setCallActive(true);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      try {
        let payload: any[] = [];
        if (file.name.endsWith('.json')) {
          payload = JSON.parse(content);
        } else if (file.name.endsWith('.csv')) {
          const lines = content.split('\n');
          const headers = lines[0].split(',').map(h => h.trim());
          payload = lines.slice(1).filter(l => l.trim()).map(line => {
             const values = line.split(',').map(v => v.trim());
             return headers.reduce((acc, h, i) => ({ ...acc, [h]: values[i] }), {});
          });
        }

        if (payload.length > 0) {
          await api.post(`/sheets/${SHEET_ID}/import`, payload);
          mutate(`/sheets/${SHEET_ID}/rows`);
          alert(`Successfully imported ${payload.length} records.`);
        }
      } catch (err) {
        console.error("Import failed:", err);
        alert("Import failed. Check console for details.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div 
      ref={gridContainerRef}
      onFocus={() => setIsGridFocused(true)}
      onBlur={() => setIsGridFocused(false)}
      tabIndex={0}
      className="flex flex-col h-screen bg-white text-black font-sans selection:bg-zinc-200 outline-none overflow-hidden"
    >
      {/* Header */}
      <div className="ss-header flex shrink-0 items-center justify-between px-4 py-2 bg-zinc-100 border-b border-zinc-300 z-50">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-black rounded flex items-center justify-center">
              <div className="w-4 h-4 border-2 border-white"></div>
            </div>
            <h1 className="text-sm font-black tracking-tighter uppercase whitespace-nowrap">Alpha Leads Registry</h1>
          </div>
          <div className="flex space-x-4">
            {["File", "Edit", "View", "Insert", "Format", "Data", "Tools", "Extensions", "Help"].map((item) => (
              <button key={item} className="text-[11px] font-bold text-zinc-600 hover:bg-zinc-200 px-2 py-1 rounded transition-colors">{item}</button>
            ))}
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            accept=".csv,.json" 
            className="hidden" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="bg-white text-black border-2 border-black px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest hover:bg-zinc-50 transition-colors"
          >
            Import Data
          </button>
          <button 
            onClick={() => setIsAddLeadDialogOpen(true)}
            className="bg-black text-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest hover:bg-zinc-800 transition-colors"
          >
            Add Lead
          </button>
          <div className="flex items-center space-x-2">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-[9px] uppercase font-black text-black tracking-widest">Live Sync</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="ss-toolbar flex items-center gap-1 p-1 bg-zinc-50 border-b border-zinc-200 overflow-x-auto no-scrollbar">
         {["UNDO", "REDO", "PRINT", "PAINT", "100%", "Arial", "10", "B", "I", "U", "A"].map((btn) => (
           <button key={btn} className="px-3 py-1 hover:bg-zinc-200 text-[10px] font-bold shrink-0 transition-colors border border-transparent hover:border-zinc-300 italic">{btn}</button>
         ))}
      </div>

      {/* Formula Bar */}
      <div className="ss-formula-bar flex border-b border-zinc-300 bg-white items-center">
        <div className="w-14 h-8 flex items-center justify-center font-black text-white text-[10px] bg-black shrink-0 tracking-widest">{activeCell}</div>
        <div className="px-3 italic text-zinc-400 font-serif border-r border-zinc-300 h-8 flex items-center bg-zinc-50 font-black">fx</div>
        <input 
          type="text" 
          value={formulaValue}
          onChange={(e) => handleFormulaUpdate(e.target.value)}
          className="flex-grow bg-transparent outline-none px-4 text-xs font-mono font-bold"
        />
      </div>

      {/* Grid */}
      <div className="flex-grow flex overflow-hidden">
        <div ref={gridContentRef} className="flex-grow overflow-auto relative bg-zinc-200 grid-scroller">
          <div className="grid relative" style={{ gridTemplateColumns: `40px repeat(${HEADERS.length}, 200px)` }}>
            {/* Selection */}
            <div ref={highlightRef} className="absolute border-2 border-black z-30 pointer-events-none transition-all duration-75 ease-out" />

            {/* Headers */}
            <div className="sticky top-0 left-0 z-40 bg-zinc-100 border-r border-b border-zinc-300 h-8" />
            {HEADERS.map((h, i) => (
              <div key={i} className="sticky top-0 z-30 bg-zinc-100 border-r border-b border-zinc-300 h-8 flex items-center px-4 shadow-sm font-black text-[10px] uppercase tracking-widest">
                <span className="text-zinc-400 mr-2">{COLUMNS[i]}</span> {h}
              </div>
            ))}

            {/* Rows */}
            {Array.from({ length: 100 }).map((_, rIdx) => {
              const rNum = rIdx + 1;
              const row = rows?.find((r: any) => r.rowIndex === rNum);
              return (
                <div key={rIdx} className="contents border-b border-zinc-300">
                  <div className="sticky left-0 z-20 bg-zinc-100 border-r border-b border-zinc-300 h-8 flex items-center justify-center text-[10px] font-black text-zinc-400">
                    {rNum}
                  </div>
                  {COLUMNS.map((col, cIdx) => {
                    const cellId = `${col}${rNum}`;
                    const field = COLUMN_MAP[col];
                    const val = row?.data?.[field] || "";
                    const isEditing = editingCell === cellId;
                    return (
                      <div 
                        key={cellId} id={`cell-${cellId}`}
                        onDoubleClick={() => startEditing(cellId)}
                        onClick={() => selectCell(cellId)}
                        className={`h-8 border-r border-b border-zinc-300 px-3 flex items-center text-xs font-medium cursor-cell transition-colors ${isEditing ? 'bg-white z-40' : 'bg-white hover:bg-zinc-50'}`}
                      >
                        {isEditing ? (
                          <input 
                            ref={cellInputRef} 
                            value={editValue} 
                            onChange={(e) => { setEditValue(e.target.value); setFormulaValue(e.target.value); }}
                            onBlur={commitEdit}
                            className="absolute inset-0 w-full h-full border-2 border-black px-2 outline-none font-mono"
                          />
                        ) : (
                          <span className="truncate">{val}</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar Actions */}
        <div className="w-16 bg-zinc-50 border-l border-zinc-300 flex flex-col items-center py-6 space-y-6 z-50">
           <div onClick={handleCallLead} className={`w-10 h-10 border-2 rounded flex items-center justify-center cursor-pointer transition-all ${callActive ? 'bg-red-500 border-red-500 animate-pulse' : 'bg-black border-black text-white hover:bg-white hover:text-black'}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
           </div>
           {[
             { color: "zinc-400", title: "SMS", path: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" },
             { color: "green-500", title: "WhatsApp", path: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" },
             { color: "zinc-400", title: "Email", path: "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z M22 6l-10 7L2 6" },
           ].map((action, i) => (
             <div 
               key={i} 
               onClick={() => setIsCommDrawerOpen(true)}
               className={`w-10 h-10 border border-${action.color} flex items-center justify-center cursor-pointer hover:border-black transition-colors`}
             >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d={action.path}></path></svg>
             </div>
           ))}
            <div 
              onClick={() => setIsAIOverlayOpen(true)}
              className={`w-10 h-10 border border-black flex items-center justify-center cursor-pointer hover:bg-black hover:text-white transition-colors ${isAIOverlayOpen ? 'opacity-30' : ''}`}
              title="Toggle AI Co-pilot"
            >
               <span className="text-[10px] font-black">AI</span>
            </div>
        </div>
      </div>

      <Softphone onCallStart={() => setCallActive(true)} onCallEnd={() => setCallActive(false)} />
      {isAIOverlayOpen && (
        <AIOverlay 
          activeLead={activeLead} 
          callActive={callActive} 
          onClose={() => setIsAIOverlayOpen(false)} 
        />
      )}
      <CommunicationDrawer 
        isOpen={isCommDrawerOpen} 
        onClose={() => setIsCommDrawerOpen(false)} 
        activeLead={activeLead} 
      />

      <AddLeadDialog 
        isOpen={isAddLeadDialogOpen}
        onClose={() => setIsAddLeadDialogOpen(false)}
        onSuccess={() => mutate(`/sheets/${SHEET_ID}/rows`)}
        columns={sheet?.columns || []}
        sheetId={SHEET_ID}
      />

      <style jsx global>{`
        .grid-scroller::-webkit-scrollbar { width: 10px; height: 10px; }
        .grid-scroller::-webkit-scrollbar-track { background: #f1f1f1; }
        .grid-scroller::-webkit-scrollbar-thumb { background: #000; border: 2px solid #f1f1f1; }
        .grid-scroller { scrollbar-width: thin; scrollbar-color: #000 #f1f1f1; }
        html, body { overflow: hidden !important; height: 100vh; }
      `}</style>
    </div>
  );
}
