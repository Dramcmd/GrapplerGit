const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState } from "react";
import { X, Upload, Loader2 } from "lucide-react";

const CATEGORIES = ["guard", "passing", "takedown", "submission", "escape", "sweep", "mount", "back_control", "leg_lock", "other"];
const PROFICIENCY = ["learning", "drilling", "competent", "sharp"];

export default function TechniqueModal({ technique, onSave, onClose }) {
  const [form, setForm] = useState(technique || {
    name: "", category: "guard", position: "", description: "",
    notes: "", proficiency: "learning", times_drilled: 0, video_url: "",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-[#111] border border-[#1e1e1e] rounded-2xl w-full max-w-md p-6 my-4" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white font-black text-lg">{technique ? "Edit Technique" : "Add Technique"}</h2>
          <button onClick={onClose} className="text-[#555] hover:text-white"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[#666] text-xs uppercase tracking-wider mb-1.5 block">Technique Name</label>
            <input
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Scissor Sweep"
              className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] focus:outline-none focus:border-[#333]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[#666] text-xs uppercase tracking-wider mb-1.5 block">Category</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm focus:outline-none focus:border-[#333]"
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c.replace("_", " ").replace(/\b\w/g, x => x.toUpperCase())}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[#666] text-xs uppercase tracking-wider mb-1.5 block">Proficiency</label>
              <select
                value={form.proficiency}
                onChange={e => setForm({ ...form, proficiency: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm focus:outline-none focus:border-[#333]"
              >
                {PROFICIENCY.map(p => (
                  <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-[#666] text-xs uppercase tracking-wider mb-1.5 block">Position / Setup</label>
            <input
              value={form.position}
              onChange={e => setForm({ ...form, position: e.target.value })}
              placeholder="e.g. Closed Guard"
              className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] focus:outline-none focus:border-[#333]"
            />
          </div>

          <div>
            <label className="text-[#666] text-xs uppercase tracking-wider mb-1.5 block">Description</label>
            <textarea
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the key details of this technique..."
              rows={3}
              className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] focus:outline-none focus:border-[#333] resize-none"
            />
          </div>

          <div>
            <label className="text-[#666] text-xs uppercase tracking-wider mb-1.5 block">Personal Notes</label>
            <textarea
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
              placeholder="What works for you, counters, variations..."
              rows={2}
              className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] focus:outline-none focus:border-[#333] resize-none"
            />
          </div>

          <div>
            <label className="text-[#666] text-xs uppercase tracking-wider mb-1.5 block">Video</label>
            <input
              value={form.video_url || ""}
              onChange={e => setForm({ ...form, video_url: e.target.value })}
              placeholder="YouTube, Instagram, Vimeo link..."
              className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] focus:outline-none focus:border-[#333]"
            />
            <div className="mt-2 flex items-center gap-2">
              <label className={`flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-[#2a2a2a] text-xs text-[#555] hover:text-white hover:border-[#444] transition-all cursor-pointer ${uploading ? "opacity-50 pointer-events-none" : ""}`}>
                {uploading ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                {uploading ? "Uploading..." : "Upload your own video"}
                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploading(true);
                    const { file_url } = await db.integrations.Core.UploadFile({ file });
                    setForm(f => ({ ...f, video_url: file_url }));
                    setUploading(false);
                  }}
                />
              </label>
              {form.video_url && form.video_url.startsWith("http") && !form.video_url.includes("youtube") && !form.video_url.includes("youtu.be") && !form.video_url.includes("instagram") && !form.video_url.includes("vimeo") && (
                <span className="text-xs text-green-400">✓ Video uploaded</span>
              )}
            </div>
          </div>

          <div>
            <label className="text-[#666] text-xs uppercase tracking-wider mb-1.5 block">Times Drilled</label>
            <input
              type="number"
              value={form.times_drilled}
              onChange={e => setForm({ ...form, times_drilled: Math.max(0, Math.min(99999, Number(e.target.value))) })}
              min={0}
              max={99999}
              className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm focus:outline-none focus:border-[#333]"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 bg-[#1a1a1a] text-[#666] rounded-xl text-sm font-semibold hover:bg-[#222] transition-all">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-semibold transition-all disabled:opacity-50">
              {saving ? "Saving..." : technique ? "Update" : "Add Technique"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}