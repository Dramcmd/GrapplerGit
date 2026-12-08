const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from "react";

import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";
import { Activity, Clock, Target, Zap, ChevronRight, TrendingUp, Award, Calendar } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard.jsx";
import GoalProgressCard from "@/components/dashboard/GoalProgressCard.jsx";
import RecentSessionCard from "@/components/dashboard/RecentSessionCard.jsx";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [techniques, setTechniques] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.auth.me().then(async (u) => {
      setUser(u);
      const [profiles, sess, gls, techs] = await Promise.all([
        db.entities.Profile.filter({ user_email: u.email }, "-created_date", 1),
        db.entities.TrainingSession.filter({ host_email: u.email }, "-created_date", 50),
        db.entities.Goal.filter({ user_email: u.email }, "-created_date", 20),
        db.entities.Technique.filter({ user_email: u.email }, "-created_date", 50),
      ]);
      if (profiles.length > 0) setProfile(profiles[0]);
      // Also get sessions where user is partner
      const partnerSess = await db.entities.TrainingSession.filter({ partner_email: u.email }, "-created_date", 50);
      const allSessions = [...sess, ...partnerSess].filter(s => s.status === "completed");
      setSessions(allSessions);
      setGoals(gls);
      setTechniques(techs);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const totalSessions = sessions.length;
  const totalHours = sessions.reduce((sum, s) => sum + (s.duration_minutes || 60), 0) / 60;
  const activeGoals = goals.filter(g => g.status === "active").length;
  const completedGoals = goals.filter(g => g.status === "completed").length;
  const recentSessions = sessions.slice(0, 3);

  const beltColors = {
    white: "bg-white", blue: "bg-blue-600", purple: "bg-purple-600",
    brown: "bg-amber-800", black: "bg-gray-900", coral: "bg-orange-400", red: "bg-violet-600"
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          {profile && (
            <div className={`w-2 h-5 rounded-sm ${beltColors[profile.belt] || "bg-white"}`} />
          )}
          <h1 className="text-3xl font-black text-white tracking-tight">
            Dashboard
          </h1>
        </div>
        <p className="text-[#555] text-sm ml-5">
          Welcome back{user?.full_name ? `, ${user.full_name.split(" ")[0]}` : ""}. Here's your training overview.
        </p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={Activity}
          label="Total Sessions"
          value={totalSessions}
          color="red"
          suffix=""
        />
        <StatCard
          icon={Clock}
          label="Hours Trained"
          value={totalHours.toFixed(1)}
          color="blue"
          suffix="hrs"
        />
        <StatCard
          icon={Target}
          label="Active Goals"
          value={activeGoals}
          color="purple"
          suffix=""
        />
        <StatCard
          icon={Award}
          label="Goals Achieved"
          value={completedGoals}
          color="amber"
          suffix=""
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Goals Section */}
        <div className="bg-[#111] border border-[#1e1e1e] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Target size={16} className="text-violet-400" />
              <h2 className="text-white font-bold text-sm uppercase tracking-widest">Active Goals</h2>
            </div>
            <Link to={createPageUrl("Goals")} className="text-[#555] hover:text-violet-400 transition-colors">
              <ChevronRight size={18} />
            </Link>
          </div>
          {goals.filter(g => g.status === "active").length === 0 ? (
            <div className="text-center py-8">
              <p className="text-[#444] text-sm">No active goals</p>
              <Link to={createPageUrl("Goals")} className="text-violet-400 text-xs mt-2 inline-block hover:underline">
                Set your first goal →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {goals.filter(g => g.status === "active").slice(0, 4).map(goal => (
                <GoalProgressCard key={goal.id} goal={goal} />
              ))}
            </div>
          )}
        </div>

        {/* Recent Sessions */}
        <div className="bg-[#111] border border-[#1e1e1e] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Zap size={16} className="text-violet-400" />
              <h2 className="text-white font-bold text-sm uppercase tracking-widest">Recent Sessions</h2>
            </div>
            <Link to={createPageUrl("Sessions")} className="text-[#555] hover:text-violet-400 transition-colors">
              <ChevronRight size={18} />
            </Link>
          </div>
          {recentSessions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-[#444] text-sm">No completed sessions yet</p>
              <Link to={createPageUrl("Sessions")} className="text-violet-400 text-xs mt-2 inline-block hover:underline">
                Find a training partner →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentSessions.map(session => (
                <RecentSessionCard key={session.id} session={session} userEmail={user?.email} />
              ))}
            </div>
          )}
        </div>

        {/* Technique Summary */}
        <div className="bg-[#111] border border-[#1e1e1e] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-violet-400" />
              <h2 className="text-white font-bold text-sm uppercase tracking-widest">Technique Library</h2>
            </div>
            <Link to={createPageUrl("Techniques")} className="text-[#555] hover:text-violet-400 transition-colors">
              <ChevronRight size={18} />
            </Link>
          </div>
          {techniques.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-[#444] text-sm">No techniques logged</p>
              <Link to={createPageUrl("Techniques")} className="text-violet-400 text-xs mt-2 inline-block hover:underline">
                Add your first technique →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {["learning", "drilling", "competent", "sharp"].map(level => {
                const count = techniques.filter(t => t.proficiency === level).length;
                const colors = { learning: "text-yellow-400", drilling: "text-blue-400", competent: "text-green-400", sharp: "text-violet-400" };
                return (
                  <div key={level} className="bg-[#0a0a0a] rounded-xl p-4 border border-[#1e1e1e]">
                    <div className={`text-2xl font-black ${colors[level]}`}>{count}</div>
                    <div className="text-[#555] text-xs capitalize mt-1">{level}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-[#111] border border-[#1e1e1e] rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <Calendar size={16} className="text-violet-400" />
            <h2 className="text-white font-bold text-sm uppercase tracking-widest">Quick Actions</h2>
          </div>
          <div className="space-y-3">
            {[
              { label: "Find a Training Partner", desc: "Book a 1-on-1 session", page: "Sessions", color: "red" },
              { label: "Log a Technique", desc: "Track what you're drilling", page: "Techniques", color: "blue" },
              { label: "Set a New Goal", desc: "Stay focused on progress", page: "Goals", color: "purple" },
            ].map(action => (
              <Link
                key={action.page}
                to={createPageUrl(action.page)}
                className="flex items-center justify-between p-4 rounded-xl bg-[#0a0a0a] border border-[#1e1e1e] hover:border-[#333] group transition-all"
              >
                <div>
                  <div className="text-white text-sm font-semibold">{action.label}</div>
                  <div className="text-[#555] text-xs mt-0.5">{action.desc}</div>
                </div>
                <ChevronRight size={16} className="text-[#444] group-hover:text-violet-400 transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}