const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState } from "react";
import { Save, X, Upload, Loader2, Film, Image } from "lucide-react";

const results = ["1st Place", "2nd Place", "3rd Place", "Gold", "Silver", "Bronze", "Finalist", "Submission Only Win", "Other"];
const weightClasses = ["Rooster", "Light Feather", "Feather", "Light", "Middle", "Medium Heavy", "Heavy", "Super Heavy", "Ultra Heavy", "Open Class"];

export default function AccomplishmentForm({ onSave, onCancel }) {
  const [form, setForm] = useState({
    title: "",
    competition_name: "",
    result: "1st Place",
    division: "",
    weight_class: "",
    gi_nogi: "Gi",
    date: "",
    location: "",
    notes: "",
    image_url: "",
    description: "",
  });
  const [uploading, setUploading] = useState(false);
  const [uploadedType, setUploadedType] = useState(null); // "image" | "video"

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const canSave = form.title && form.competition_name && form.result;

  const handleMediaUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await db.integrations.Core.UploadFile({ file });
    set("image_url", file_url);
    setUploadedType(file.type.startsWith("video") ? "video" : "image");
    setUploading(false);
  };

  const isVideo = (url) => url && (url.includes(".mp4") || url.includes(".mov") || url.includes(".webm") || uploadedType === "video");

  return (
    <div className="bg-[#111] border border-[#2a2a2a] rounded-2xl p-6 mb-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-bold text-white">Add Highlight</h3>
        <button onClick={onCancel} className="text-[#555] hover:text-white transition-colors">
          <X size={18} />
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Title / Description *</label>
          <input value={form.title} onChange={e => set("title", e.target.value)} placeholder="e.g. Absolute Division Champion"
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-violet-600 transition-colors" />
        </div>

        {/* Media Upload */}
        <div>
          <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Photo or Video</label>
          {form.image_url ? (
            <div className="relative rounded-xl overflow-hidden bg-[#0a0a0a] border border-[#2a2a2a]">
              {isVideo(form.image_url) ? (
                <video src={form.image_url} controls className="w-full max-h-48 object-contain" />
              ) : (
                <img src={form.image_url} alt="highlight" className="w-full max-h-48 object-cover" />
              )}
              <button
                onClick={() => { set("image_url", ""); setUploadedType(null); }}
                className="absolute top-2 right-2 bg-black/70 text-white rounded-full p-1 hover:bg-black transition-all"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <label className={`flex flex-col items-center justify-center gap-2 py-6 rounded-xl border border-dashed border-[#2a2a2a] text-[#555] hover:text-white hover:border-[#444] transition-all cursor-pointer ${uploading ? "opacity-50 pointer-events-none" : ""}`}>
              {uploading ? <Loader2 size={20} className="animate-spin" /> : <Upload size={20} />}
              <span className="text-xs">{uploading ? "Uploading..." : "Upload photo or video"}</span>
              <span className="text-[10px] text-[#444]">MP4, MOV, JPG, PNG supported</span>
              <input type="file" accept="image/*,video/*" className="hidden" onChange={handleMediaUpload} />
            </label>
          )}
        </div>

        {/* Caption / Description */}
        <div>
          <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Caption</label>
          <textarea value={form.description} onChange={e => set("description", e.target.value)} rows={2}
            placeholder="Write a brief description of this highlight..."
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-violet-600 transition-colors resize-none" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Competition Name *</label>
            <input value={form.competition_name} onChange={e => set("competition_name", e.target.value)} placeholder="e.g. IBJJF Worlds 2024"
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-violet-600 transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Result *</label>
            <select value={form.result} onChange={e => set("result", e.target.value)}
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-violet-600 transition-colors">
              {results.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Division</label>
            <input value={form.division} onChange={e => set("division", e.target.value)} placeholder="e.g. Adult Male"
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-violet-600 transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Weight Class</label>
            <select value={form.weight_class} onChange={e => set("weight_class", e.target.value)}
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-violet-600 transition-colors">
              <option value="">Select...</option>
              {weightClasses.map(w => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Gi / No-Gi</label>
            <div className="flex gap-2">
              {["Gi", "No-Gi", "Both"].map(g => (
                <button key={g} onClick={() => set("gi_nogi", g)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${form.gi_nogi === g ? "bg-violet-600 text-white" : "bg-[#1a1a1a] border border-[#2a2a2a] text-[#666] hover:text-white"}`}>
                  {g}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Date</label>
            <input type="date" value={form.date} onChange={e => set("date", e.target.value)}
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-violet-600 transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Location</label>
            <input value={form.location} onChange={e => set("location", e.target.value)} placeholder="City, Country"
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-violet-600 transition-colors" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Notes</label>
          <textarea value={form.notes} onChange={e => set("notes", e.target.value)} rows={2} placeholder="Any additional notes..."
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-violet-600 transition-colors resize-none" />
        </div>

        <div className="flex gap-3 pt-2">
          <button onClick={onCancel} className="flex-1 bg-[#1a1a1a] border border-[#2a2a2a] text-[#888] font-semibold py-3 rounded-xl text-sm hover:text-white transition-all">
            Cancel
          </button>
          <button onClick={() => onSave(form)} disabled={!canSave}
            className="flex-1 flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white font-bold py-3 rounded-xl text-sm transition-all">
            <Save size={15} />
            Save
          </button>
        </div>
      </div>
    </div>
  );
}