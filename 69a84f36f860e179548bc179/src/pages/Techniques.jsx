const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from "react";

import { Plus, Search, Loader2, BookOpen } from "lucide-react";
import TechniqueCard from "@/components/techniques/TechniqueCard";
import TechniqueModal from "@/components/techniques/TechniqueModal";

const CATEGORIES = ["all", "guard", "passing", "takedown", "submission", "escape", "sweep", "mount", "back_control", "leg_lock", "other"];
const PROFICIENCY = ["all", "learning", "drilling", "competent", "sharp"];

export default function Techniques() {
  const [user, setUser] = useState(null);
  const [techniques, setTechniques] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [profFilter, setProfFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    db.auth.me().then(async (u) => {
      setUser(u);
      await loadTechniques(u);
    }).catch(() => setLoading(false));
  }, []);

  const loadTechniques = async (u) => {
    setLoading(true);
    const data = await db.entities.Technique.filter({ user_email: u.email }, "-created_date", 100);
    setTechniques(data);
    setLoading(false);
  };

  const handleSave = async (data) => {
    if (editing) {
      await db.entities.Technique.update(editing.id, data);
    } else {
      await db.entities.Technique.create({ ...data, user_email: user.email });
    }
    setShowModal(false);
    setEditing(null);
    await loadTechniques(user);
  };

  const handleDelete = async (id) => {
    await db.entities.Technique.delete(id);
    await loadTechniques(user);
  };

  const filtered = techniques.filter(t => {
    const catMatch = catFilter === "all" || t.category === catFilter;
    const profMatch = profFilter === "all" || t.proficiency === profFilter;
    const searchMatch = !search || t.name?.toLowerCase().includes(search.toLowerCase()) || t.position?.toLowerCase().includes(search.toLowerCase());
    return catMatch && profMatch && searchMatch;
  });

  const proficiencyCounts = ["learning", "drilling", "competent", "sharp"].reduce((acc, p) => {
    acc[p] = techniques.filter(t => t.proficiency === p).length;
    return acc;
  }, {});

  const profColors = { learning: "text-yellow-400", drilling: "text-blue-400", competent: "text-green-400", sharp: "text-red-400" };
  const profBg = { learning: "bg-yellow-400/10 border-yellow-400/20", drilling: "bg-blue-400/10 border-blue-400/20", competent: "bg-green-400/10 border-green-400/20", sharp: "bg-red-400/10 border-red-400/20" };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Techniques</h1>
          <p className="text-[#555] text-sm mt-1">Your personal technique library</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowModal(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-red-500 text-white rounded-xl text-sm font-semibold transition-all"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Add Technique</span>
        </button>
      </div>

      {/* Proficiency Summary */}
      <div className="grid grid-cols-4 gap-3 mb-8">
        {["learning", "drilling", "competent", "sharp"].map(p => (
          <button
            key={p}
            onClick={() => setProfFilter(profFilter === p ? "all" : p)}
            className={`rounded-xl p-4 border text-left transition-all ${profFilter === p ? profBg[p] : "bg-[#111] border-[#1e1e1e] hover:border-[#333]"}`}
          >
            <div className={`text-2xl font-black ${profColors[p]}`}>{proficiencyCounts[p]}</div>
            <div className="text-[#555] text-xs capitalize mt-1">{p}</div>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#444]" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search techniques..."
          className="w-full pl-9 pr-4 py-2.5 bg-[#111] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] focus:outline-none focus:border-[#333]"
        />
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setCatFilter(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap capitalize transition-all ${catFilter === cat ? "bg-violet-600 text-white" : "bg-[#1a1a1a] text-[#666] hover:text-white border border-[#2a2a2a]"}`}
          >
            {cat.replace("_", " ")}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-violet-400" size={28} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen size={36} className="text-[#333] mx-auto mb-3" />
          <p className="text-[#444] font-semibold">No techniques found</p>
          <p className="text-[#333] text-sm mt-1">Start building your technique library</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(tech => (
            <TechniqueCard
              key={tech.id}
              technique={tech}
              onEdit={() => { setEditing(tech); setShowModal(true); }}
              onDelete={() => handleDelete(tech.id)}
            />
          ))}
        </div>
      )}

      {showModal && (
        <TechniqueModal
          technique={editing}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditing(null); }}
        />
      )}
    </div>
  );
}