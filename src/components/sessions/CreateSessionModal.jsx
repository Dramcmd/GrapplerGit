import { db } from "@/api/db";

import { useState } from "react";
import { X } from "lucide-react";

// NOTE: This component was missing from the Base44 export and was rebuilt from
// its usage in pages/Sessions.jsx and the TrainingSession entity schema.

const SESSION_TYPES = ["sparring", "drilling", "positional", "open_mat", "technique_study"];

const inputClass =
  "w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] focus:outline-none focus:border-[#333]";
const labelClass = "text-[#666] text-xs uppercase tracking-wider mb-1.5 block";

const toLabel = (s) => s.replace("_", " ").replace(/\b\w/g, (x) => x.toUpperCase());

export default function CreateSessionModal({ user, profile, onClose, onCreated }) {
  const [form, setForm] = useState({
    title: "",
    session_type: "sparring",
    session_date: "",
    session_time: "",
    duration_minutes: 60,
    location: "",
    notes: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setError(null);
    try {
      await db.entities.TrainingSession.create({
        ...form,
        duration_minutes: Number(form.duration_minutes) || 60,
        status: "open",
        host_email: user.email,
        host_name: profile?.display_name || user.full_name,
        host_belt: profile?.belt || "white",
      });
      onCreated?.();
    } catch (err) {
      setError(err.message || "Failed to create session");
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={onClose}>
      <div className="bg-[#111] border border-[#1e1e1e] rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white font-black text-lg">Post a Session</h2>
          <button onClick={onClose} className="text-[#555] hover:text-white"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Title</label>
            <input required value={form.title} onChange={set("title")} placeholder="e.g. Guard passing rounds" className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Session Type</label>
            <select value={form.session_type} onChange={set("session_type")} className={inputClass}>
              {SESSION_TYPES.map(t => <option key={t} value={t}>{toLabel(t)}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Date</label>
              <input required type="date" value={form.session_date} onChange={set("session_date")} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Time</label>
              <input type="time" value={form.session_time} onChange={set("session_time")} className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Duration (min)</label>
              <input type="number" min={15} step={15} value={form.duration_minutes} onChange={set("duration_minutes")} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Location</label>
              <input value={form.location} onChange={set("location")} placeholder="Academy or gym" className={inputClass} />
            </div>
          </div>

          <div>
            <label className={labelClass}>Notes</label>
            <textarea value={form.notes} onChange={set("notes")} rows={2} placeholder="What do you want to work on?" className={`${inputClass} resize-none`} />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 bg-[#1a1a1a] text-[#666] rounded-xl text-sm font-semibold hover:bg-[#222] transition-all">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-semibold transition-all disabled:opacity-50">
              {saving ? "Posting..." : "Post Session"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
