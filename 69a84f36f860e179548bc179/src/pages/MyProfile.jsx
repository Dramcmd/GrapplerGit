const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from "react";

import ProfileEditor from "@/components/profile/ProfileEditor";
import ProfileView from "@/components/profile/ProfileView";
import { Loader2 } from "lucide-react";

export default function MyProfile() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const u = await db.auth.me();
    setUser(u);
    const profiles = await db.entities.Profile.filter({ user_email: u.email }, "-created_date", 1);
    if (profiles.length > 0) setProfile(profiles[0]);
    setLoading(false);
  };

  const handleSave = async (data) => {
    if (profile) {
      const updated = await db.entities.Profile.update(profile.id, data);
      setProfile(updated);
    } else {
      const created = await db.entities.Profile.create({ ...data, user_email: user.email });
      setProfile(created);
    }
    setEditing(false);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <Loader2 className="animate-spin text-red-500" size={28} />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {editing || !profile ? (
        <ProfileEditor
          user={user}
          profile={profile}
          onSave={handleSave}
          onCancel={() => setEditing(false)}
          isNew={!profile}
        />
      ) : (
        <ProfileView
          profile={profile}
          user={user}
          isOwner={true}
          onEdit={() => setEditing(true)}
        />
      )}
    </div>
  );
}