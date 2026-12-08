const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from "react";

import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Search, UserPlus, UserCheck, Loader2, Users, School } from "lucide-react";
import TeamsTab from "@/components/community/TeamsTab";
import SchoolLookup from "@/components/community/SchoolLookup";

const beltColors = {
  white: "bg-white text-gray-800 border border-gray-300",
  blue: "bg-blue-600 text-white",
  purple: "bg-purple-600 text-white",
  brown: "bg-amber-800 text-white",
  black: "bg-gray-900 text-white border border-gray-700",
  coral: "bg-orange-400 text-white",
  red: "bg-red-600 text-white",
};

const beltBarColors = {
  white: "bg-gray-200",
  blue: "bg-blue-600",
  purple: "bg-purple-600",
  brown: "bg-amber-800",
  black: "bg-gray-800",
  coral: "bg-orange-400",
  red: "bg-red-600",
};

export default function Community() {
  const [profiles, setProfiles] = useState([]);
  const [myProfile, setMyProfile] = useState(null);
  const [user, setUser] = useState(null);
  const [search, setSearch] = useState("");
  const [beltFilter, setBeltFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("athletes");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [allProfiles, u] = await Promise.all([
      db.entities.Profile.list("-created_date", 100),
      db.auth.me().catch(() => null),
    ]);
    setProfiles(allProfiles);
    setUser(u);
    if (u) {
      const mine = allProfiles.find(p => p.user_email === u.email);
      setMyProfile(mine || null);
    }
    setLoading(false);
  };

  const handleFollow = async (targetEmail) => {
    if (!myProfile) return;
    const following = myProfile.following || [];
    const isFollowing = following.includes(targetEmail);
    const newFollowing = isFollowing ? following.filter(e => e !== targetEmail) : [...following, targetEmail];
    const updated = await db.entities.Profile.update(myProfile.id, { following: newFollowing });
    setMyProfile(updated);
  };

  const belts = ["all", "white", "blue", "purple", "brown", "black"];

  const filtered = profiles.filter(p => {
    if (p.user_email === user?.email) return false;
    const matchSearch = !search || p.display_name?.toLowerCase().includes(search.toLowerCase()) || p.academy?.toLowerCase().includes(search.toLowerCase());
    const matchBelt = beltFilter === "all" || p.belt === beltFilter;
    return matchSearch && matchBelt;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-white tracking-tight mb-1">Community</h1>
        <p className="text-[#555] text-sm">Connect with athletes worldwide</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#111] border border-[#1e1e1e] rounded-xl p-1 mb-6">
        {[
          { id: "athletes", label: "Athletes", icon: UserPlus },
          { id: "teams", label: "Teams", icon: Users },
          { id: "schools", label: "Find a School", icon: School },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              activeTab === tab.id ? "bg-violet-600 text-white" : "text-[#555] hover:text-white"
            }`}
          >
            <tab.icon size={15} />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {activeTab === "teams" && <TeamsTab user={user} myProfile={myProfile} />}
      {activeTab === "schools" && <SchoolLookup />}

      {activeTab === "athletes" && (
      <div>
      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#444]" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search athletes, academies..."
            className="w-full bg-[#111] border border-[#1e1e1e] rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-[#444] outline-none focus:border-[#333] transition-colors"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {belts.map(b => (
            <button
              key={b}
              onClick={() => setBeltFilter(b)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all capitalize ${
                beltFilter === b ? "bg-violet-600 text-white" : "bg-[#111] border border-[#1e1e1e] text-[#666] hover:text-white"
              }`}
            >
              {b === "all" ? "All Belts" : b}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-violet-400" size={28} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map(profile => {
            const isFollowing = myProfile?.following?.includes(profile.user_email);
            return (
              <div key={profile.id} className="bg-[#111] border border-[#1e1e1e] rounded-2xl overflow-hidden hover:border-[#2a2a2a] transition-all">
                <div className={`h-1.5 ${beltBarColors[profile.belt] || "bg-gray-600"}`} />
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <Link to={`${createPageUrl("PublicProfile")}?email=${profile.user_email}`}>
                      {profile.avatar_url ? (
                        <img src={profile.avatar_url} className="w-12 h-12 rounded-xl object-cover" alt="" />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-[#1a1a1a] flex items-center justify-center text-lg font-black text-[#333]">
                          {profile.display_name?.[0] || "?"}
                        </div>
                      )}
                    </Link>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div>
                          <Link to={`${createPageUrl("PublicProfile")}?email=${profile.user_email}`} className="font-bold text-white hover:text-violet-400 transition-colors text-sm">
                            {profile.display_name}
                          </Link>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md capitalize ${beltColors[profile.belt]}`}>
                              {profile.belt}
                            </span>
                            {profile.stripes > 0 && (
                              <div className="flex gap-0.5">
                                {Array.from({ length: profile.stripes }).map((_, i) => (
                                  <div key={i} className="w-1.5 h-3 bg-white rounded-sm" />
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        {user && myProfile && (
                          <button
                            onClick={() => handleFollow(profile.user_email)}
                            className={`flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
                              isFollowing ? "bg-[#1a1a1a] border border-[#2a2a2a] text-[#666]" : "bg-violet-600 hover:bg-violet-700 text-white"
                            }`}
                          >
                            {isFollowing ? <UserCheck size={12} /> : <UserPlus size={12} />}
                            {isFollowing ? "Following" : "Follow"}
                          </button>
                        )}
                      </div>
                      <div className="mt-1 text-xs text-[#555] space-y-0.5">
                        {profile.academy && <div>🥋 {profile.academy}</div>}
                        {profile.location && <div>📍 {profile.location}</div>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-16 text-[#444]">
          <p className="text-lg font-semibold">No athletes found</p>
          <p className="text-sm mt-1">Try adjusting your search</p>
        </div>
      )}
      </div>)}
    </div>
  );
}