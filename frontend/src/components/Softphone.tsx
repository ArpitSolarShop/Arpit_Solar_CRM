"use client";

import { useState, useEffect, useRef } from "react";
import * as SIP from "sip.js";

interface SoftphoneProps {
  onCallEnd?: (duration: number) => void;
  onCallStart?: () => void;
}

export default function Softphone({ onCallStart, onCallEnd }: SoftphoneProps) {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [callStatus, setCallStatus] = useState<"IDLE" | "CONNECTING" | "INCALL" | "HELD">("IDLE");
  const [timer, setTimer] = useState(0);
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (callStatus === "INCALL") {
      timerRef.current = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      if (callStatus === "IDLE") setTimer(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [callStatus]);

  const formatTime = (s: number) => {
    const min = Math.floor(s / 60);
    const sec = s % 60;
    return `${min}:${sec.toString().padStart(2, "0")}`;
  };

  const handleDial = () => {
    if (!phoneNumber) return;
    setCallStatus("CONNECTING");
    onCallStart?.();
    
    // Simulate SIP negotiation
    setTimeout(() => {
      setCallStatus("INCALL");
    }, 2000);
  };

  const handleHangup = () => {
    const finalDuration = timer;
    setCallStatus("IDLE");
    onCallEnd?.(finalDuration);
  };

  const addDigit = (digit: string) => {
    setPhoneNumber((prev) => prev + digit);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button 
        onClick={() => setVisible(!visible)}
        className="fixed bottom-10 right-10 w-16 h-16 bg-black text-white rounded-full flex items-center justify-center shadow-2xl z-[100] hover:scale-105 transition-transform active:scale-95 border-2 border-white/20"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
        </svg>
      </button>

      {/* Main Softphone UI */}
      {visible && (
        <div className="fixed bottom-32 right-10 w-72 bg-white border border-black shadow-[0_20px_50px_rgba(0,0,0,0.3)] z-[100] flex flex-col font-mono animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="bg-black text-white p-3 flex justify-between items-center select-none">
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase">Alpha Voice Terminal</span>
            <button onClick={() => setVisible(false)} className="hover:text-zinc-400">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>

          <div className="p-4 flex flex-col space-y-4">
            {/* Display */}
            <div className="bg-zinc-100 border border-zinc-200 p-3 flex flex-col items-center justify-center min-h-[80px]">
              {callStatus === "IDLE" ? (
                <input 
                  type="text" 
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="ENTER NUMBER..."
                  className="bg-transparent text-center text-xl font-bold w-full outline-none text-black placeholder:text-zinc-300"
                />
              ) : (
                <div className="flex flex-col items-center">
                  <span className="text-zinc-400 text-[10px] font-black uppercase tracking-widest animate-pulse mb-1">
                    {callStatus === "CONNECTING" ? "COMM LINK ESTABLISHING..." : "CALL IN PROGRESS"}
                  </span>
                  <span className="text-xl font-black text-black">{phoneNumber || "UNKNOWN"}</span>
                  {callStatus === "INCALL" && <span className="text-sm font-bold mt-1 text-black bg-zinc-200 px-2 py-0.5">{formatTime(timer)}</span>}
                </div>
              )}
            </div>

            {/* Keypad */}
            {callStatus === "IDLE" && (
              <div className="grid grid-cols-3 gap-2">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map((key) => (
                  <button 
                    key={key} 
                    onClick={() => addDigit(key)}
                    className="h-10 border border-zinc-200 hover:bg-black hover:text-white transition-colors flex items-center justify-center font-bold text-sm"
                  >
                    {key}
                  </button>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex space-x-2">
              {callStatus === "IDLE" ? (
                <button 
                  onClick={handleDial}
                  className="flex-grow bg-black text-white h-12 font-bold text-xs tracking-widest hover:bg-zinc-800 transition-colors flex items-center justify-center"
                >
                  DIAL CONNECTION
                </button>
              ) : (
                <button 
                  onClick={handleHangup}
                  className="flex-grow bg-red-600 text-white h-12 font-bold text-xs tracking-widest hover:bg-red-700 transition-colors flex items-center justify-center"
                >
                  TERMINATE CALL
                </button>
              )}
              {callStatus === "IDLE" && (
                <button 
                  onClick={() => setPhoneNumber("")}
                  className="w-12 border border-zinc-200 hover:bg-zinc-100 flex items-center justify-center"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-black"><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"></path><line x1="18" y1="9" x2="12" y2="15"></line><line x1="12" y1="9" x2="18" y2="15"></line></svg>
                </button>
              )}
            </div>
          </div>

          <div className="bg-zinc-50 border-t border-zinc-200 p-2 flex items-center justify-center">
            <div className="flex space-x-1 items-center">
              <div className={`w-1.5 h-1.5 rounded-full ${callStatus === "INCALL" ? 'bg-green-500 animate-pulse' : 'bg-zinc-300'}`}></div>
              <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest">SIP Station Alpha v1.0</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
