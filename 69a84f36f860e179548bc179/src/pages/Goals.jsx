const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from "react";

import { Plus, Target, Loader2, CheckCircle2 } from "lucide-react";
import GoalCard from "@/components/goals/GoalCard";
import GoalModal from "@/components/goals/GoalModal";

const CATEGORIES = ["all", "belt_promotion", "competition", "technique", "fitness", "consistency", "other"];

export default function Goals() {
  const [user, setUser] = useState(null);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("active");
  const [catFilter, setCatFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    db.auth.me().then(async (u) => {
      setUser(u);
      await loadGoals(u);
    }).catch(() => setLoading(false));
  }, []);

  const loadGoals = async (u) => {
    setLoading(true);
    const data = await db.entities.Goal.filter({ user_email: u.email }, "-created_date", 50);
    setGoals(data);
    setLoading(false);
  };

  const handleSave = async (data) => {
    if (editing) {
      await db.entities.Goal.update(editing.id, data);
    } else {
      await db.entities.Goal.create({ ...data, user_email: user.email });
    }
    setShowModal(false);
    setEditing(null);
    await loadGoals(user);
  };

  const handleDelete = async (id) => {
    await db.entities.Goal.delete(id);
    await loadGoals(user);
  };

  const handleUpdateProgress = async (goal, progress) => {
    const status = progress >= 100 ? "completed" : goal.status;
    await db.entities.Goal.update(goal.id, { progress, status });
    await loadGoals(user);
  };

  const handleComplete = async (goal) => {
    await db.entities.Goal.update(goal.id, { status: "completed", progress: 100 });
    await loadGoals(user);
  };

  const filtered = goals.filter(g => {
    const statusMatch = filter === "all" || g.status === filter;
    const catMatch = catFilter === "all" || g.category === catFilter;
    return statusMatch && catMatch;
  });

  const activeCount = goals.filter(g => g.status === "active").length;
  const completedCount = goals.filter(g => g.status === "completed").length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Goals</h1>
          <p className="text-[#555] text-sm mt-1">Track your training milestones</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowModal(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-red-500 text-white rounded-xl text-sm font-semibold transition-all"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">New Goal</span>
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-[#111] border border-[#1e1e1e] rounded-2xl p-5">
          <div className="text-3xl font-black text-violet-400">{activeCount}</div>
          <div className="text-[#555] text-sm mt-1">Active Goals</div>
        </div>
        <div className="bg-[#111] border border-[#1e1e1e] rounded-2xl p-5">
          <div className="text-3xl font-black text-green-500">{completedCount}</div>
          <div className="text-[#555] text-sm mt-1">Completed</div>
        </div>
      </div>

      {/* Status Filter */}
      <div className="flex gap-2 mb-4">
        {["active", "completed", "paused", "all"].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${filter === s ? "bg-violet-600 text-white" : "bg-[#1a1a1a] text-[#666] hover:text-white border border-[#2a2a2a]"}`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setCatFilter(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap capitalize transition-all ${catFilter === cat ? "bg-white/10 text-white" : "text-[#555] hover:text-white"}`}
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
          <Target size={36} className="text-[#333] mx-auto mb-3" />
          <p className="text-[#444] font-semibold">No goals here</p>
          <p className="text-[#333] text-sm mt-1">Set your first goal and start tracking progress</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(goal => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onEdit={() => { setEditing(goal); setShowModal(true); }}
              onDelete={() => handleDelete(goal.id)}
              onUpdateProgress={handleUpdateProgress}
              onComplete={() => handleComplete(goal)}
            />
          ))}
        </div>
      )}

      {showModal && (
        <GoalModal
          goal={editing}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditing(null); }}
        />
      )}
    </div>
  );
}