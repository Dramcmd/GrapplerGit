import { useState } from "react";
import { X } from "lucide-react";

const CATEGORIES = ["belt_promotion", "competition", "technique", "fitness", "consistency", "other"];

export default function GoalModal({ goal, onSave, onClose }) {
  const [form, setForm] = useState(goal || {
    title: "", description: "", category: "technique",
    target_date: "", status: "active", progress: 0,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={onClose}>
      <div className="bg-[#111] border border-[#1e1e1e] rounded-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white font-black text-lg">{goal ? "Edit Goal" : "New Goal"}</h2>
          <button onClick={onClose} className="text-[#555] hover:text-white"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[#666] text-xs uppercase tracking-wider mb-1.5 block">Goal Title</label>
            <input
              required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Get my blue belt"
              className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] focus:outline-none focus:border-[#333]"
            />
          </div>

          <div>
            <label className="text-[#666] text-xs uppercase tracking-wider mb-1.5 block">Description</label>
            <textarea
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="What does achieving this goal look like?"
              rows={2}
              className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] focus:outline-none focus:border-[#333] resize-none"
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
              <label className="text-[#666] text-xs uppercase tracking-wider mb-1.5 block">Target Date</label>
              <input
                type="date"
                value={form.target_date}
                onChange={e => setForm({ ...form, target_date: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm focus:outline-none focus:border-[#333]"
              />
            </div>
          </div>

          <div>
            <label className="text-[#666] text-xs uppercase tracking-wider mb-1.5 block">Initial Progress: {form.progress}%</label>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={form.progress}
              onChange={e => setForm({ ...form, progress: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 bg-[#1a1a1a] text-[#666] rounded-xl text-sm font-semibold hover:bg-[#222] transition-all">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-semibold transition-all disabled:opacity-50">
              {saving ? "Saving..." : goal ? "Update Goal" : "Create Goal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}