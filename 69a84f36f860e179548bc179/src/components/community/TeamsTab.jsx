const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from "react";

import { Plus, Users, X, Loader2, UserPlus, UserCheck } from "lucide-react";

export default function TeamsTab({ user, myProfile }) {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", academy: "", location: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = async () => {
    setLoading(true);
    const data = await db.entities.Team.list("-created_date", 50);
    setTeams(data);
    setLoading(false);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    await db.entities.Team.create({
      ...form,
      creator_email: user.email,
      creator_name: myProfile?.display_name || user.full_name,
      members: [user.email],
    });
    setForm({ name: "", description: "", academy: "", location: "" });
    setShowCreate(false);
    await loadTeams();
    setSaving(false);
  };

  const handleJoin = async (team) => {
    if (!user) return;
    const members = team.members || [];
    const isMember = members.includes(user.email);
    const newMembers = isMember ? members.filter(e => e !== user.email) : [...members, user.email];
    await db.entities.Team.update(team.id, { members: newMembers });
    await loadTeams();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-[#555] text-sm">{teams.length} team{teams.length !== 1 ? "s" : ""}</p>
        {user && (
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-all"
          >
            <Plus size={15} /> Create Team
          </button>
        )}
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setShowCreate(false)}>
          <div className="bg-[#111] border border-[#1e1e1e] rounded-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-black text-lg">Create a Team</h2>
              <button onClick={() => setShowCreate(false)} className="text-[#555] hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <input
                required
                placeholder="Team Name"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] outline-none focus:border-[#333]"
              />
              <input
                placeholder="Academy / Affiliation (optional)"
                value={form.academy}
                onChange={e => setForm({ ...form, academy: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] outline-none focus:border-[#333]"
              />
              <input
                placeholder="Location (optional)"
                value={form.location}
                onChange={e => setForm({ ...form, location: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] outline-none focus:border-[#333]"
              />
              <textarea
                placeholder="Description (optional)"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] outline-none focus:border-[#333] resize-none"
              />
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowCreate(false)} className="flex-1 py-2.5 bg-[#1a1a1a] text-[#666] rounded-xl text-sm font-semibold hover:bg-[#222] transition-all">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-semibold transition-all disabled:opacity-50">
                  {saving ? "Creating..." : "Create Team"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-violet-400" size={28} /></div>
      ) : teams.length === 0 ? (
        <div className="text-center py-16 text-[#444]">
          <Users size={40} className="mx-auto mb-3 text-[#2a2a2a]" />
          <p className="font-semibold text-white">No teams yet</p>
          <p className="text-sm mt-1">Be the first to create one</p>
        </div>
      ) : (
        <div className="space-y-4">
          {teams.map(team => {
            const isMember = team.members?.includes(user?.email);
            const isCreator = team.creator_email === user?.email;
            return (
              <div key={team.id} className="bg-[#111] border border-[#1e1e1e] rounded-2xl p-5 hover:border-[#2a2a2a] transition-all">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-white text-base">{team.name}</h3>
                    {team.academy && <p className="text-xs text-violet-400 font-semibold mt-0.5">{team.academy}</p>}
                    {team.location && <p className="text-xs text-[#555] mt-0.5">📍 {team.location}</p>}
                    {team.description && <p className="text-sm text-[#888] mt-2 leading-relaxed">{team.description}</p>}
                    <div className="flex items-center gap-3 mt-3">
                      <span className="flex items-center gap-1 text-xs text-[#555]">
                        <Users size={12} /> {team.members?.length || 0} member{(team.members?.length || 0) !== 1 ? "s" : ""}
                      </span>
                      {team.creator_name && <span className="text-xs text-[#444]">by {team.creator_name}</span>}
                    </div>
                  </div>
                  {user && !isCreator && (
                    <button
                      onClick={() => handleJoin(team)}
                      className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl transition-all whitespace-nowrap ${
                        isMember ? "bg-[#1a1a1a] border border-[#2a2a2a] text-[#666]" : "bg-violet-600 hover:bg-violet-500 text-white"
                      }`}
                    >
                      {isMember ? <UserCheck size={13} /> : <UserPlus size={13} />}
                      {isMember ? "Joined" : "Join"}
                    </button>
                  )}
                  {isCreator && (
                    <span className="text-xs text-violet-400 font-semibold bg-violet-950 px-2 py-1 rounded-lg">Your Team</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}