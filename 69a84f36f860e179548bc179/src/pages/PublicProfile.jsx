const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from "react";

import ProfileView from "@/components/profile/ProfileView";
import { Loader2, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function PublicProfile() {
  const [profile, setProfile] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const email = params.get("email");
    if (!email) { navigate(-1); return; }

    Promise.all([
      db.entities.Profile.filter({ user_email: email }, "-created_date", 1),
      db.auth.me().catch(() => null),
    ]).then(([profiles, u]) => {
      if (profiles.length > 0) setProfile(profiles[0]);
      setUser(u);
      setLoading(false);
    });
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <Loader2 className="animate-spin text-red-500" size={28} />
    </div>
  );

  if (!profile) return (
    <div className="flex flex-col items-center justify-center h-screen text-[#555]">
      <p className="text-lg font-semibold">Profile not found</p>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[#555] hover:text-white mb-6 text-sm transition-colors">
        <ArrowLeft size={16} /> Back
      </button>
      <ProfileView profile={profile} user={user} isOwner={false} />
    </div>
  );
}