import { useState } from "react";
import { Save, ArrowLeft } from "lucide-react";

const belts = ["white", "blue", "purple", "brown", "black", "coral", "red"];
const beltColors = {
  white: "bg-white border-2 border-gray-300",
  blue: "bg-blue-600",
  purple: "bg-purple-600",
  brown: "bg-amber-800",
  black: "bg-gray-800 border border-gray-600",
  coral: "bg-orange-400",
  red: "bg-red-600",
};

export default function ProfileEditor({ user, profile, onSave, onCancel, isNew }) {
  const [form, setForm] = useState({
    display_name: profile?.display_name || user?.full_name || "",
    username: profile?.username || "",
    bio: profile?.bio || "",
    belt: profile?.belt || "white",
    stripes: profile?.stripes || 0,
    weight_class: profile?.weight_class || "",
    academy: profile?.academy || "",
    location: profile?.location || "",
    avatar_url: profile?.avatar_url || "",
    cover_url: profile?.cover_url || "",
    instagram: profile?.instagram || "",
    years_training: profile?.years_training || "",
  });

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const weightClasses = ["Rooster", "Light Feather", "Feather", "Light", "Middle", "Medium Heavy", "Heavy", "Super Heavy", "Ultra Heavy", "Open Class"];

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        {!isNew && (
          <button onClick={onCancel} className="text-[#555] hover:text-white transition-colors">
            <ArrowLeft size={20} />
          </button>
        )}
        <div>
          <h1 className="text-2xl font-black text-white">{isNew ? "Set Up Your Profile" : "Edit Profile"}</h1>
          <p className="text-[#555] text-sm">{isNew ? "Tell the community who you are" : "Update your info"}</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Belt Selection */}
        <div>
          <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-3">Belt Rank</label>
          <div className="flex gap-2 flex-wrap">
            {belts.map(b => (
              <button
                key={b}
                onClick={() => set("belt", b)}
                className={`w-12 h-7 rounded-lg transition-all ${beltColors[b]} ${form.belt === b ? "ring-2 ring-violet-500 ring-offset-2 ring-offset-[#0a0a0a]" : ""}`}
                title={b}
              />
            ))}
          </div>
          <p className="text-xs text-[#555] mt-2 capitalize">Selected: {form.belt} belt</p>
        </div>

        {/* Stripes */}
        <div>
          <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-3">Stripes (0-4)</label>
          <div className="flex gap-2">
            {[0, 1, 2, 3, 4].map(n => (
              <button
                key={n}
                onClick={() => set("stripes", n)}
                className={`w-10 h-10 rounded-xl text-sm font-bold transition-all ${
                  form.stripes === n ? "bg-violet-600 text-white" : "bg-[#1a1a1a] border border-[#2a2a2a] text-[#666] hover:text-white"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Display Name *</label>
            <input value={form.display_name} onChange={e => set("display_name", e.target.value)}
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-violet-600 transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Username</label>
            <input value={form.username} onChange={e => set("username", e.target.value)} placeholder="@handle"
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-violet-600 transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Academy</label>
            <input value={form.academy} onChange={e => set("academy", e.target.value)} placeholder="Your gym / academy"
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-violet-600 transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Weight Class</label>
            <select value={form.weight_class} onChange={e => set("weight_class", e.target.value)}
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-violet-600 transition-colors">
              <option value="">Select weight class</option>
              {weightClasses.map(w => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Location</label>
            <input value={form.location} onChange={e => set("location", e.target.value)} placeholder="City, Country"
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-violet-600 transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Years Training</label>
            <input type="number" value={form.years_training} onChange={e => set("years_training", parseInt(e.target.value))}
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-violet-600 transition-colors" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Bio</label>
          <textarea value={form.bio} onChange={e => set("bio", e.target.value)} rows={3} placeholder="Tell the community about yourself..."
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-violet-600 transition-colors resize-none" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Avatar URL</label>
            <input value={form.avatar_url} onChange={e => set("avatar_url", e.target.value)} placeholder="https://..."
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-violet-600 transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666] uppercase tracking-widest mb-2">Cover Image URL</label>
            <input value={form.cover_url} onChange={e => set("cover_url", e.target.value)} placeholder="https://..."
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-violet-600 transition-colors" />
          </div>
        </div>

        <button
          onClick={() => onSave(form)}
          disabled={!form.display_name}
          className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white font-bold py-4 rounded-2xl transition-all text-sm"
        >
          <Save size={16} />
          {isNew ? "Create Profile" : "Save Changes"}
        </button>
      </div>
    </div>
  );
}