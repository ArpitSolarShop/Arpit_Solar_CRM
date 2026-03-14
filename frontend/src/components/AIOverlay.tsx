"use client";

import { useState, useEffect, useRef } from "react";

interface AIOverlayProps {
  activeLead?: { name: string; phone: string } | null;
  callActive: boolean;
  onClose?: () => void;
}

export default function AIOverlay({ activeLead, callActive, onClose }: AIOverlayProps) {
  const [transcription, setTranscription] = useState<string[]>([]);
  const [sentiment, setSentiment] = useState<"POSITIVE" | "NEGATIVE" | "NEUTRAL">("NEUTRAL");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [script, setScript] = useState<string | null>(null);
  const [position, setPosition] = useState({ x: 200, y: 100 }); // Default position: top-right offset
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ offsetX: number, offsetY: number } | null>(null);

  useEffect(() => {
    if (callActive) {
      setScript("PROMPT: 'Hello, I'm calling from Project Alpha. I noticed you were interested in our enterprise CRM solutions. Do you have a moment to discuss your current challenges?'");
      const interval = setInterval(() => {
        const phrases = [
          "Yes, I'm looking for a CRM solution.",
          "We have about 50 agents currently.",
          "Our main pain point is data silos.",
          "How does your pricing look for enterprise?",
          "Can we integrate with our existing Asterisk setup?",
        ];
        const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
        setTranscription(prev => [...prev, randomPhrase].slice(-5));
        
        if (randomPhrase.includes("pricing")) setSentiment("NEUTRAL");
        if (randomPhrase.includes("pain point")) setSentiment("NEGATIVE");
        if (randomPhrase.includes("CRM solution")) setSentiment("POSITIVE");

        setSuggestions([
          "Explain Hybrid JSONB storage",
          "Offer a proof-of-concept deploy",
          "Mention Whisper-V3 transcription",
        ]);
      }, 4000);
      return () => clearInterval(interval);
    } else {
      setTranscription([]);
      setSentiment("NEUTRAL");
      setSuggestions([]);
      setScript(null);
    }
  }, [callActive]);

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
        // Calculate new position from the right/top as the base is "fixed"
        // But it's easier to just use top/left for a draggable widget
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

  if (!callActive && !activeLead) return null;

  return (
    <div 
      style={{ left: `${position.x}px`, top: `${position.y}px` }}
      className={`fixed w-80 bg-black/90 text-white border border-white/20 shadow-2xl z-[90] font-mono flex flex-col backdrop-blur-md select-none transition-shadow ${isDragging ? 'shadow-white/10 scale-[1.01]' : 'shadow-black/50'} ${isDragging ? 'cursor-grabbing' : ''}`}
    >
      <div 
        onMouseDown={handleMouseDown}
        className="p-3 border-b border-white/10 flex justify-between items-center cursor-grab active:cursor-grabbing hover:bg-white/5"
      >
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-zinc-400">AI CO-PILOT</span>
        </div>
        <div className="flex items-center space-x-3">
          <div className="text-[9px] bg-white/10 px-1.5 py-0.5 rounded text-white font-black opacity-60">WHISPER-V3</div>
          <button 
            onClick={onClose}
            className="text-zinc-500 hover:text-white transition-colors p-1"
          >
           <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
        {/* Active Script */}
        {script && (
          <div className="bg-white text-black p-3 border-l-4 border-zinc-400 pointer-events-auto">
            <p className="text-[9px] font-black uppercase tracking-widest mb-2 opacity-60">Live Talk-Track</p>
            <p className="text-[11px] font-bold leading-relaxed italic">
              {script}
            </p>
          </div>
        )}

        {/* Transcription */}
        <div className="space-y-2">
          <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Live Transcription</p>
          <div className="bg-white/5 p-3 rounded border border-white/5 min-h-[100px] flex flex-col justify-end">
            {transcription.length === 0 ? (
              <span className="text-zinc-600 text-[10px] italic">LISTENING FOR AUDIO...</span>
            ) : (
              transcription.map((line, i) => (
                <div key={i} className="text-[11px] mb-1 leading-relaxed animate-in fade-in slide-in-from-left-2 transition-all">
                  <span className="text-zinc-500 mr-2">CUSTOMER:</span>
                  <span className="text-zinc-100">{line}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Sentiment */}
        <div className="flex justify-between items-center bg-white/5 p-3 rounded">
            <div>
                 <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-1">Sentiment</p>
                 <span className={`text-xs font-black ${sentiment === 'POSITIVE' ? 'text-green-500' : sentiment === 'NEGATIVE' ? 'text-red-500' : 'text-zinc-400'}`}>
                    {sentiment}
                 </span>
            </div>
            <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${sentiment === 'POSITIVE' ? 'border-green-500 text-green-500' : sentiment === 'NEGATIVE' ? 'border-red-500 text-red-500' : 'border-zinc-500 text-zinc-500'}`}>
                {sentiment === 'POSITIVE' ? '✓' : sentiment === 'NEGATIVE' ? '!' : '-'}
            </div>
        </div>

        {/* Generative Suggestions */}
        <div className="space-y-2">
          <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">AI SUGGESTIONS</p>
          <div className="flex flex-wrap gap-2">
             {suggestions.map((s, i) => (
                <button key={i} className="bg-white text-black px-2 py-1 text-[9px] font-black uppercase hover:bg-zinc-200 transition-colors pointer-events-auto">
                    + {s}
                </button>
             ))}
             {suggestions.length === 0 && <span className="text-zinc-700 text-[10px]">WAITING...</span>}
          </div>
        </div>
      </div>

      <div className="p-2 bg-white/5 flex items-center justify-center text-[8px] text-zinc-600 tracking-widest">
        ALPHA-INTELLIGENCE // REAL-TIME
      </div>
    </div>
  );
}
