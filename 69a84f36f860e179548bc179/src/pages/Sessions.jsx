const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from "react";

import { Plus, Search, Users, Clock, MapPin, ChevronDown, Loader2 } from "lucide-react";
import SessionCard from "@/components/sessions/SessionCard";
import CreateSessionModal from "@/components/sessions/CreateSessionModal";

const SESSION_TYPES = ["all", "sparring", "drilling", "positional", "open_mat", "technique_study"];

export default function Sessions() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [mySessions, setMySessions] = useState([]);
  const [filter, setFilter] = useState("all");
  const [tab, setTab] = useState("find"); // find | mine
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    db.auth.me().then(async (u) => {
      setUser(u);
      const profiles = await db.entities.Profile.filter({ user_email: u.email }, "-created_date", 1);
      if (profiles.length > 0) setProfile(profiles[0]);
      await loadSessions(u);
    }).catch(() => setLoading(false));
  }, []);

  const loadSessions = async (u) => {
    setLoading(true);
    const [open, hosted, partnered] = await Promise.all([
      db.entities.TrainingSession.filter({ status: "open" }, "-created_date", 30),
      db.entities.TrainingSession.filter({ host_email: u.email }, "-created_date", 30),
      db.entities.TrainingSession.filter({ partner_email: u.email }, "-created_date", 30),
    ]);
    setSessions(open.filter(s => s.host_email !== u.email));
    const mine = [...hosted, ...partnered.filter(p => !hosted.find(h => h.id === p.id))];
    setMySessions(mine.sort((a, b) => new Date(b.created_date) - new Date(a.created_date)));
    setLoading(false);
  };

  const handleJoin = async (session) => {
    await db.entities.TrainingSession.update(session.id, {
      partner_email: user.email,
      partner_name: user.full_name,
      partner_belt: profile?.belt || "white",
      status: "matched",
    });
    await loadSessions(user);
  };

  const handleComplete = async (session) => {
    await db.entities.TrainingSession.update(session.id, { status: "completed" });
    await loadSessions(user);
  };

  const handleCancel = async (session) => {
    await db.entities.TrainingSession.update(session.id, { status: "cancelled" });
    await loadSessions(user);
  };

  const filtered = sessions.filter(s => {
    const typeMatch = filter === "all" || s.session_type === filter;
    const searchMatch = !search || s.title?.toLowerCase().includes(search.toLowerCase()) || s.location?.toLowerCase().includes(search.toLowerCase()) || s.host_name?.toLowerCase().includes(search.toLowerCase());
    return typeMatch && searchMatch;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Sessions</h1>
          <p className="text-[#555] text-sm mt-1">Find a training partner for 1-on-1 training</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-red-500 text-white rounded-xl text-sm font-semibold transition-all"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Post Session</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#111] border border-[#1e1e1e] rounded-xl p-1 mb-6 w-fit">
        {[{ key: "find", label: "Find Partner" }, { key: "mine", label: "My Sessions" }].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${tab === t.key ? "bg-violet-600 text-white" : "text-[#666] hover:text-white"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "find" && (
        <>
          {/* Search + Filter */}
          <div className="flex gap-3 mb-6">
            <div className="flex-1 relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#444]" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search sessions, locations, partners..."
                className="w-full pl-9 pr-4 py-2.5 bg-[#111] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] focus:outline-none focus:border-[#333]"
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
            {SESSION_TYPES.map(type => (
              <button
                key={type}
                onClick={() => setFilter(type)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap capitalize transition-all ${filter === type ? "bg-violet-600 text-white" : "bg-[#1a1a1a] text-[#666] hover:text-white border border-[#2a2a2a]"}`}
              >
                {type.replace("_", " ")}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="animate-spin text-violet-400" size={28} />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <Users size={36} className="text-[#333] mx-auto mb-3" />
              <p className="text-[#444] font-semibold">No open sessions</p>
              <p className="text-[#333] text-sm mt-1">Be the first to post a session</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {filtered.map(session => (
                <SessionCard
                  key={session.id}
                  session={session}
                  user={user}
                  onJoin={handleJoin}
                  onComplete={handleComplete}
                  onCancel={handleCancel}
                  isOwner={false}
                />
              ))}
            </div>
          )}
        </>
      )}

      {tab === "mine" && (
        loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-violet-400" size={28} />
          </div>
        ) : mySessions.length === 0 ? (
          <div className="text-center py-16">
            <Clock size={36} className="text-[#333] mx-auto mb-3" />
            <p className="text-[#444] font-semibold">No sessions yet</p>
            <p className="text-[#333] text-sm mt-1">Post or join a session to get started</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {mySessions.map(session => (
              <SessionCard
                key={session.id}
                session={session}
                user={user}
                onJoin={handleJoin}
                onComplete={handleComplete}
                onCancel={handleCancel}
                isOwner={session.host_email === user?.email}
              />
            ))}
          </div>
        )
      )}

      {showCreate && (
        <CreateSessionModal
          user={user}
          profile={profile}
          onClose={() => setShowCreate(false)}
          onCreated={() => { setShowCreate(false); loadSessions(user); }}
        />
      )}
    </div>
  );
}