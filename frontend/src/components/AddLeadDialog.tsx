"use client";

import { useState } from "react";
import api from "@/lib/api";

interface AddLeadDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  columns: any[];
  sheetId: string;
}

export default function AddLeadDialog({ isOpen, onClose, onSuccess, columns, sheetId }: AddLeadDialogProps) {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newFieldName, setNewFieldName] = useState("");
  const [extraFields, setExtraFields] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post(`/sheets/${sheetId}/rows`, formData);
      setFormData({});
      setExtraFields([]);
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Failed to add lead:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddExtraField = () => {
    if (!newFieldName.trim()) return;
    const key = newFieldName.trim().toLowerCase().replace(/\s+/g, '_');
    if (!extraFields.includes(key) && !columns.some(c => c.key === key)) {
      setExtraFields([...extraFields, key]);
      setFormData({ ...formData, [key]: "" });
    }
    setNewFieldName("");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
      <div className="bg-white text-black w-full max-w-xl border-4 border-black shadow-[12px_12px_0_rgba(0,0,0,1)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b-4 border-black bg-zinc-50 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-black uppercase tracking-tighter italic">Register New Lead</h2>
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">Dynamic Schema Enabled // Sheet: {sheetId}</p>
          </div>
          <button onClick={onClose} className="p-2 border-2 border-black hover:bg-black hover:text-white transition-all transform active:translate-y-1">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar bg-white">
          <div className="grid grid-cols-2 gap-6">
            {columns.filter(col => col.dataType !== 'FORMULA').map((col) => (
              <div key={col.id} className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 block">{col.name}</label>
                <input
                  type={col.dataType === 'NUMBER' ? 'number' : 'text'}
                  required
                  placeholder={`Enter ${col.name.toLowerCase()}...`}
                  value={formData[col.key] || ""}
                  onChange={(e) => setFormData({ ...formData, [col.key]: e.target.value })}
                  className="w-full border-2 border-black p-3 text-xs font-bold focus:ring-4 focus:ring-black focus:outline-none transition-all placeholder:text-zinc-300"
                />
              </div>
            ))}
            
            {/* Render Extra Fields */}
            {extraFields.map((field) => (
              <div key={field} className="space-y-2 animate-in fade-in slide-in-from-top-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 block">{field.replace(/_/g, ' ')} (NEW FIELD)</label>
                <textarea
                  placeholder={`Enter value for ${field}...`}
                  value={formData[field] || ""}
                  onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                  className="w-full border-2 border-blue-600 bg-blue-50/10 p-3 text-xs font-bold focus:ring-4 focus:ring-blue-600 focus:outline-none transition-all"
                />
              </div>
            ))}
          </div>

          {/* Add New Field UI */}
          <div className="mt-8 p-4 border-2 border-dashed border-zinc-300 bg-zinc-50">
             <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3">Add Dynamic Field on the Fly</p>
             <div className="flex gap-2">
                <input 
                  type="text" 
                  value={newFieldName}
                  onChange={(e) => setNewFieldName(e.target.value)}
                  placeholder="Field label (e.g. LinkedIn Profile)"
                  className="flex-1 border-2 border-zinc-300 p-2 text-[10px] font-bold outline-none focus:border-black"
                />
                <button 
                  type="button"
                  onClick={handleAddExtraField}
                  className="bg-black text-white px-4 py-2 text-[10px] font-black uppercase tracking-widest hover:bg-zinc-800 transition-colors"
                >
                  Add to Form
                </button>
             </div>
          </div>
          
          <div className="pt-6 border-t-2 border-dashed border-zinc-200">
             <div className="bg-zinc-100 p-4 border-2 border-black">
                <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 mb-1">Quantum Schema Notice</p>
                <p className="text-[11px] font-medium leading-relaxed italic">New fields added here will automatically expand the database schema. Hybrid JSONB ensures 100% data integrity for unstructured fields.</p>
             </div>
          </div>
        </form>

        {/* Actions */}
        <div className="p-6 border-t-4 border-black bg-zinc-50 flex justify-end space-x-4">
          <button 
            type="button"
            onClick={onClose}
            className="px-8 py-3 text-[10px] font-black uppercase tracking-widest border-2 border-black hover:bg-zinc-100 transition-all"
          >
            Abort
          </button>
          <button 
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={`px-12 py-3 text-[10px] font-black uppercase tracking-widest bg-black text-white hover:bg-zinc-800 transition-all shadow-[6px_6px_0_rgba(0,0,0,0.2)] active:translate-y-1 active:shadow-none ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isSubmitting ? "Processing..." : "Commit Lead"}
          </button>
        </div>
      </div>
    </div>
  );
}
