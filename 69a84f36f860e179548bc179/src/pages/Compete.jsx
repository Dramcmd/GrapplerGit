const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from "react";

import { Trophy, Plus, Trash2, Loader2, Medal, Eye, EyeOff, ChevronDown, ChevronUp } from "lucide-react";
import AccomplishmentForm from "@/components/compete/AccomplishmentForm";

const resultEmoji = {
  "1st Place": "🥇", "Gold": "🥇",
  "2nd Place": "🥈", "Silver": "🥈",
  "3rd Place": "🥉", "Bronze": "🥉",
  "Finalist": "🏅",
  "Submission Only Win": "⚡",
  "Other": "🎖",
};

const giColors = {
  "Gi": "bg-blue-900 text-blue-300",
  "No-Gi": "bg-orange-900 text-orange-300",
  "Both": "bg-purple-900 text-purple-300",
};

function HighlightCard({ a, onDelete, giColors, resultEmoji }) {
  const hasMedia = !!a.image_url;
  const isVideo = hasMedia && (a.image_url.includes(".mp4") || a.image_url.includes(".mov") || a.image_url.includes(".webm"));
  const [mediaOpen, setMediaOpen] = useState(false);

  return (
    <div className="bg-[#111] border border-[#1e1e1e] rounded-2xl p-4 hover:border-[#2a2a2a] transition-all">
      <div className="flex items-start gap-4">
        <div className="text-3xl flex-shrink-0">{resultEmoji[a.result] || "🎖"}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-bold text-white">{a.competition_name}</h3>
              <p className="text-violet-400 font-semibold text-sm">{a.result}</p>
            </div>
            <button onClick={() => onDelete(a.id)} className="text-[#333] hover:text-red-500 transition-colors flex-shrink-0">
              <Trash2 size={15} />
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {a.division && <span className="text-xs text-[#666] bg-[#1a1a1a] px-2 py-1 rounded-lg">{a.division}</span>}
            {a.weight_class && <span className="text-xs text-[#666] bg-[#1a1a1a] px-2 py-1 rounded-lg">{a.weight_class}</span>}
            {a.gi_nogi && <span className={`text-xs px-2 py-1 rounded-lg font-medium ${giColors[a.gi_nogi]}`}>{a.gi_nogi}</span>}
            {a.date && <span className="text-xs text-[#555]">📅 {a.date}</span>}
            {a.location && <span className="text-xs text-[#555]">📍 {a.location}</span>}
          </div>
          {a.description && <p className="text-sm text-[#888] mt-2">{a.description}</p>}
          {a.notes && <p className="text-xs text-[#666] mt-2 italic">{a.notes}</p>}
          {hasMedia && (
            <div className="mt-3">
              <button
                onClick={() => setMediaOpen(o => !o)}
                className="flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 font-semibold transition-colors"
              >
                {mediaOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                {mediaOpen ? "Hide" : "View"} {isVideo ? "Video" : "Photo"}
              </button>
              {mediaOpen && (
                <div className="mt-2 rounded-xl overflow-hidden">
                  {isVideo ? (
                    <video src={a.image_url} controls className="w-full max-h-64 object-contain bg-black rounded-xl" />
                  ) : (
                    <img src={a.image_url} alt="highlight" className="w-full max-h-64 object-cover rounded-xl" />
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Compete() {
  const [accomplishments, setAccomplishments] = useState([]);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const u = await db.auth.me().catch(() => null);
    setUser(u);
    if (u) {
      const profiles = await db.entities.Profile.filter({ user_email: u.email }, "-created_date", 1);
      if (profiles.length > 0) {
        setProfile(profiles[0]);
        setHidden(profiles[0].hide_compete || false);
      }
      const accs = await db.entities.Accomplishment.filter({ user_email: u.email }, "-date", 50);
      setAccomplishments(accs);
    }
    setLoading(false);
  };

  const handleSave = async (data) => {
    await db.entities.Accomplishment.create({
      ...data,
      user_email: user.email,
      user_name: profile?.display_name || user.full_name,
    });
    setShowForm(false);
    loadData();
  };

  const handleDelete = async (id) => {
    await db.entities.Accomplishment.delete(id);
    loadData();
  };

  const toggleHidden = async () => {
    if (!profile) return;
    const newVal = !hidden;
    setHidden(newVal);
    await db.entities.Profile.update(profile.id, { hide_compete: newVal });
  };

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <Loader2 className="animate-spin text-violet-500" size={28} />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight mb-1">Highlights</h1>
          <p className="text-[#555] text-sm">Your competition moments & achievements</p>
        </div>
        {user && (
          <div className="flex items-center gap-2">
            <button
              onClick={toggleHidden}
              title={hidden ? "Show on public profile" : "Hide from public profile"}
              className={`flex items-center gap-2 border text-xs font-semibold px-3 py-2 rounded-xl transition-all ${
                hidden
                  ? "bg-[#1a1a1a] border-[#2a2a2a] text-[#888]"
                  : "bg-[#1a1a1a] border-[#2a2a2a] text-green-400"
              }`}
            >
              {hidden ? <EyeOff size={14} /> : <Eye size={14} />}
              {hidden ? "Hidden" : "Visible"}
            </button>
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all"
            >
              <Plus size={16} />
              Add Highlight
            </button>
          </div>
        )}
      </div>

      {showForm && (
        <AccomplishmentForm onSave={handleSave} onCancel={() => setShowForm(false)} />
      )}

      {/* Stats Bar */}
      {accomplishments.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { label: "Total Titles", value: accomplishments.length, icon: "🏆" },
            { label: "Gold Medals", value: accomplishments.filter(a => a.result === "1st Place" || a.result === "Gold").length, icon: "🥇" },
            { label: "Podiums", value: accomplishments.filter(a => ["1st Place","2nd Place","3rd Place","Gold","Silver","Bronze"].includes(a.result)).length, icon: "🏅" },
          ].map(s => (
            <div key={s.label} className="bg-[#111] border border-[#1e1e1e] rounded-2xl p-4 text-center">
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className="text-xl font-black text-white">{s.value}</div>
              <div className="text-xs text-[#555]">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {accomplishments.length === 0 && !showForm ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🏆</div>
          <p className="text-lg font-bold text-white">No titles logged yet</p>
          <p className="text-[#555] text-sm mt-1">Start building your legacy</p>
        </div>
      ) : (
        <div className="space-y-3">
          {accomplishments.map(a => (
            <HighlightCard key={a.id} a={a} onDelete={handleDelete} giColors={giColors} resultEmoji={resultEmoji} />
          ))}
        </div>
      )}
    </div>
  );
}