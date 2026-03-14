"use client";

import { useState, useEffect, useRef } from "react";

interface CommunicationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeLead?: { id: string; name: string; phone: string } | null;
}

export default function CommunicationDrawer({ isOpen, onClose, activeLead }: CommunicationDrawerProps) {
  const [activeTab, setActiveTab] = useState<"whatsapp" | "sms" | "email">("whatsapp");
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState<any[]>([]);
  const [position, setPosition] = useState({ x: 100, y: 150 }); // Floating position
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ offsetX: number, offsetY: number } | null>(null);

  const handleSend = () => {
    if (!message) return;
    const newMessage = {
      id: Date.now(),
      type: activeTab,
      content: message,
      timestamp: new Date().toLocaleTimeString(),
      status: "SENT",
    };
    setHistory([newMessage, ...history]);
    setMessage("");
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    const rect = (e.currentTarget as HTMLElement).parentElement?.getBoundingClientRect();
    if (rect) {
      dragRef.current = {
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
      };
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && dragRef.current) {
        setPosition({
          x: e.clientX - dragRef.current.offsetX,
          y: e.clientY - dragRef.current.offsetY,
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      dragRef.current = null;
    };

    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging]);

  if (!isOpen) return null;

  return (
    <div 
      style={{ left: `${position.x}px`, top: `${position.y}px` }}
      className={`fixed w-[400px] bg-white border-2 border-black z-[100] shadow-[8px_8px_0_rgba(0,0,0,1)] flex flex-col font-sans select-none transition-shadow ${isDragging ? 'shadow-[12px_12px_0_rgba(0,0,0,1)] scale-[1.01]' : ''}`}
    >
      <div className="flex flex-col h-full bg-white text-black">
        {/* Header - Drag handle */}
        <div 
          onMouseDown={handleMouseDown}
          className="p-4 border-b-2 border-black flex justify-between items-center bg-zinc-50 cursor-grab active:cursor-grabbing hover:bg-zinc-100 transition-colors"
        >
          <div>
            <h2 className="text-xl font-black uppercase tracking-tighter">Multi-Channel Hub</h2>
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Lead: {activeLead?.name || "None"}</p>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-black hover:text-white transition-colors border border-black"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b-2 border-black">
          {["whatsapp", "sms", "email"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-black text-white' : 'bg-white text-black border-r-2 border-black last:border-r-0 hover:bg-zinc-100'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* History */}
        <div className="h-[300px] overflow-y-auto p-4 space-y-4 bg-zinc-50 custom-scrollbar">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-zinc-400 space-y-2 opacity-50">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
              <span className="text-[10px] uppercase font-bold tracking-widest text-center">Awaiting Transmission History</span>
            </div>
          ) : (
            history.map((msg) => (
              <div key={msg.id} className="border-2 border-black p-3 bg-white shadow-[4px_4px_0_rgba(0,0,0,1)] pointer-events-auto">
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-[8px] font-black px-1.5 py-0.5 uppercase border-2 border-black ${msg.type === 'whatsapp' ? 'bg-green-100' : msg.type === 'sms' ? 'bg-blue-100' : 'bg-zinc-100'}`}>
                    {msg.type}
                  </span>
                  <span className="text-[8px] font-bold text-zinc-400">{msg.timestamp}</span>
                </div>
                <p className="text-[12px] font-medium leading-relaxed">{msg.content}</p>
                <div className="mt-2 flex items-center space-x-1">
                  <span className="w-1 h-1 bg-black rounded-full"></span>
                  <span className="text-[8px] font-black uppercase tracking-widest">{msg.status}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input */}
        <div className="p-4 border-t-2 border-black bg-white">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`Type your ${activeTab} message...`}
            className="w-full border-2 border-black p-3 text-[12px] h-24 focus:ring-0 focus:border-black resize-none font-sans pointer-events-auto"
          ></textarea>
          <button
            onClick={handleSend}
            className="w-full mt-3 bg-black text-white py-3 text-[10px] font-black uppercase tracking-widest hover:bg-zinc-800 transition-all active:translate-y-0.5 active:shadow-none shadow-[4px_4px_0_rgba(0,0,0,0.2)] pointer-events-auto"
          >
            Dispatch Communication
          </button>
        </div>
      </div>
    </div>
  );
}
