const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from "react";

import { MapPin, Edit2, Users, Trophy, UserPlus, UserCheck, Instagram, Youtube, Globe, Twitter, Facebook } from "lucide-react";
import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";

const beltGradients = {
  white: "from-gray-100 to-gray-200",
  blue: "from-blue-700 to-blue-900",
  purple: "from-purple-700 to-purple-900",
  brown: "from-amber-800 to-amber-950",
  black: "from-gray-800 to-black",
  coral: "from-orange-400 to-orange-600",
  red: "from-red-600 to-red-900",
};

const beltColors = {
  white: "bg-white border border-gray-300 text-gray-800",
  blue: "bg-blue-600 text-white",
  purple: "bg-purple-600 text-white",
  brown: "bg-amber-800 text-white",
  black: "bg-gray-900 text-white border border-gray-700",
  coral: "bg-orange-400 text-white",
  red: "bg-red-600 text-white",
};

export default function ProfileView({ profile, user, isOwner, onEdit }) {
  const [accomplishments, setAccomplishments] = useState([]);
  const [followerCount, setFollowerCount] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [myProfile, setMyProfile] = useState(null);

  useEffect(() => {
    loadData();
  }, [profile]);

  const loadData = async () => {
    const accs = await db.entities.Accomplishment.filter({ user_email: profile.user_email }, "-date", 3);
    setAccomplishments(accs);

    // Count followers (profiles that follow this person)
    const allProfiles = await db.entities.Profile.list("-created_date", 100);
    const followers = allProfiles.filter(p => p.following?.includes(profile.user_email));
    setFollowerCount(followers.length);

    if (user && !isOwner) {
      const myProfiles = await db.entities.Profile.filter({ user_email: user.email }, "-created_date", 1);
      if (myProfiles.length > 0) {
        setMyProfile(myProfiles[0]);
        setIsFollowing(myProfiles[0].following?.includes(profile.user_email) || false);
      }
    }
  };

  const handleFollow = async () => {
    if (!myProfile) return;
    const following = myProfile.following || [];
    const newFollowing = isFollowing
      ? following.filter(e => e !== profile.user_email)
      : [...following, profile.user_email];
    await db.entities.Profile.update(myProfile.id, { following: newFollowing });
    setIsFollowing(!isFollowing);
    setFollowerCount(prev => isFollowing ? prev - 1 : prev + 1);
    setMyProfile(prev => ({ ...prev, following: newFollowing }));
  };

  const stripes = profile.stripes || 0;

  return (
    <div>
      {/* Cover */}
      <div className={`h-40 rounded-2xl bg-gradient-to-r ${beltGradients[profile.belt] || "from-gray-800 to-gray-900"} relative overflow-hidden`}>
        {profile.cover_url && (
          <img src={profile.cover_url} alt="" className="w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-black/30" />
      </div>

      {/* Profile Info */}
      <div className="px-4 -mt-12 relative">
        <div className="flex items-end justify-between mb-4">
          <div className="relative">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} className="w-24 h-24 rounded-2xl object-cover border-4 border-[#0a0a0a]" alt="" />
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-[#1a1a1a] border-4 border-[#0a0a0a] flex items-center justify-center text-3xl font-black text-[#333]">
                {profile.display_name?.[0] || "?"}
              </div>
            )}
            <div className={`absolute -bottom-2 -right-2 px-2 py-0.5 rounded-lg text-[10px] font-bold capitalize ${beltColors[profile.belt]}`}>
              {profile.belt}
            </div>
          </div>
          <div className="mb-2">
            {isOwner ? (
              <button onClick={onEdit} className="flex items-center gap-2 bg-[#1a1a1a] border border-[#2a2a2a] text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-[#222] transition-all">
                <Edit2 size={14} />
                Edit Profile
              </button>
            ) : user && (
              <button onClick={handleFollow} className={`flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl transition-all ${
                isFollowing ? "bg-[#1a1a1a] border border-[#2a2a2a] text-[#888]" : "bg-red-600 hover:bg-red-700 text-white"
              }`}>
                {isFollowing ? <><UserCheck size={14} /> Following</> : <><UserPlus size={14} /> Follow</>}
              </button>
            )}
          </div>
        </div>

        <div className="mb-4">
          <h1 className="text-2xl font-black text-white">{profile.display_name}</h1>
          {profile.username && <p className="text-[#555] text-sm">@{profile.username}</p>}
          {profile.bio && <p className="text-[#aaa] text-sm mt-2 leading-relaxed">{profile.bio}</p>}
        </div>

        {/* Belt with stripes */}
        <div className="flex items-center gap-3 mb-4">
          <div className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize ${beltColors[profile.belt]}`}>
            {profile.belt} Belt
          </div>
          {stripes > 0 && (
            <div className="flex gap-1">
              {Array.from({ length: stripes }).map((_, i) => (
                <div key={i} className="w-3 h-4 bg-white rounded-sm border border-gray-300" />
              ))}
            </div>
          )}
          {profile.weight_class && (
            <span className="text-[#555] text-xs">{profile.weight_class}</span>
          )}
        </div>

        {/* Stats */}
        <div className="flex gap-6 mb-4">
          <div className="text-center">
            <div className="text-xl font-black text-white">{followerCount}</div>
            <div className="text-xs text-[#555]">Followers</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-black text-white">{profile.following?.length || 0}</div>
            <div className="text-xs text-[#555]">Following</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-black text-white">{accomplishments.length}</div>
            <div className="text-xs text-[#555]">Titles</div>
          </div>
        </div>

        {/* Meta */}
        <div className="flex flex-wrap gap-3 mb-6 text-xs text-[#666]">
          {profile.academy && <span>🥋 {profile.academy}</span>}
          {profile.location && <span><MapPin size={11} className="inline" /> {profile.location}</span>}
          {profile.years_training && <span>⏱ {profile.years_training} years training</span>}
        </div>

        {/* Social Links */}
        {!profile.hide_socials && (profile.instagram || profile.tiktok || profile.youtube || profile.twitter || profile.facebook || profile.website) && (
          <div className="mb-6">
            <h3 className="text-sm font-bold text-[#888] uppercase tracking-widest mb-3">Socials</h3>
            <div className="flex flex-wrap gap-2">
              {profile.instagram && (
                <a href={`https://instagram.com/${profile.instagram.replace(/^@/, "")}`} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-[#111] border border-[#1e1e1e] rounded-xl px-3 py-2 text-pink-400 hover:border-pink-600 transition-all text-xs font-semibold">
                  <Instagram size={13} /> Instagram
                </a>
              )}
              {profile.tiktok && (
                <a href={`https://tiktok.com/@${profile.tiktok.replace(/^@/, "")}`} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-[#111] border border-[#1e1e1e] rounded-xl px-3 py-2 text-white hover:border-gray-500 transition-all text-xs font-semibold">
                  🎵 TikTok
                </a>
              )}
              {profile.youtube && (
                <a href={`https://youtube.com/@${profile.youtube.replace(/^@/, "")}`} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-[#111] border border-[#1e1e1e] rounded-xl px-3 py-2 text-red-400 hover:border-red-600 transition-all text-xs font-semibold">
                  <Youtube size={13} /> YouTube
                </a>
              )}
              {profile.twitter && (
                <a href={`https://x.com/${profile.twitter.replace(/^@/, "")}`} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-[#111] border border-[#1e1e1e] rounded-xl px-3 py-2 text-sky-400 hover:border-sky-600 transition-all text-xs font-semibold">
                  <Twitter size={13} /> X
                </a>
              )}
              {profile.facebook && (
                <a href={`https://facebook.com/${profile.facebook}`} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-[#111] border border-[#1e1e1e] rounded-xl px-3 py-2 text-blue-400 hover:border-blue-600 transition-all text-xs font-semibold">
                  <Facebook size={13} /> Facebook
                </a>
              )}
              {profile.website && (
                <a href={profile.website} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-[#111] border border-[#1e1e1e] rounded-xl px-3 py-2 text-green-400 hover:border-green-600 transition-all text-xs font-semibold">
                  <Globe size={13} /> Website
                </a>
              )}
            </div>
          </div>
        )}

        {/* Recent Accomplishments */}
        {!profile.hide_compete && accomplishments.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-bold text-[#888] uppercase tracking-widest mb-3">Recent Titles</h3>
            <div className="space-y-2">
              {accomplishments.map(a => (
                <div key={a.id} className="flex items-center gap-3 bg-[#111] border border-[#1e1e1e] rounded-xl px-4 py-3">
                  <span className="text-xl">{a.result === "1st Place" || a.result === "Gold" ? "🥇" : a.result === "2nd Place" || a.result === "Silver" ? "🥈" : "🥉"}</span>
                  <div>
                    <div className="text-sm font-semibold text-white">{a.result} — {a.competition_name}</div>
                    <div className="text-xs text-[#555]">{a.division} {a.gi_nogi && `• ${a.gi_nogi}`} {a.date && `• ${a.date}`}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}