const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from "react";

import { Save, Loader2, Instagram, Youtube, Globe, Twitter, Facebook, Eye, EyeOff } from "lucide-react";

const platforms = [
  {
    key: "instagram",
    label: "Instagram",
    icon: Instagram,
    color: "from-pink-500 to-purple-600",
    placeholder: "your_handle",
    prefix: "https://instagram.com/",
    iconColor: "text-pink-400",
  },
  {
    key: "tiktok",
    label: "TikTok",
    icon: null,
    color: "from-gray-800 to-black",
    placeholder: "@your_handle",
    prefix: "https://tiktok.com/@",
    iconColor: "text-white",
    emoji: "🎵",
  },
  {
    key: "youtube",
    label: "YouTube",
    icon: Youtube,
    color: "from-red-600 to-red-800",
    placeholder: "channel_name",
    prefix: "https://youtube.com/@",
    iconColor: "text-red-400",
  },
  {
    key: "twitter",
    label: "X / Twitter",
    icon: Twitter,
    color: "from-sky-500 to-sky-700",
    placeholder: "your_handle",
    prefix: "https://x.com/",
    iconColor: "text-sky-400",
  },
  {
    key: "facebook",
    label: "Facebook",
    icon: Facebook,
    color: "from-blue-600 to-blue-800",
    placeholder: "your_page",
    prefix: "https://facebook.com/",
    iconColor: "text-blue-400",
  },
  {
    key: "website",
    label: "Website",
    icon: Globe,
    color: "from-green-600 to-green-800",
    placeholder: "https://yourwebsite.com",
    prefix: "",
    iconColor: "text-green-400",
  },
];

export default function SocialLinks() {
  const [profile, setProfile] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [hideSocials, setHideSocials] = useState(false);
  const [form, setForm] = useState({
    instagram: "", tiktok: "", youtube: "", twitter: "", facebook: "", website: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const u = await db.auth.me();
    setUser(u);
    const profiles = await db.entities.Profile.filter({ user_email: u.email }, "-created_date", 1);
    if (profiles.length > 0) {
      const p = profiles[0];
      setProfile(p);
      setHideSocials(p.hide_socials || false);
      setForm({
        instagram: p.instagram || "",
        tiktok: p.tiktok || "",
        youtube: p.youtube || "",
        twitter: p.twitter || "",
        facebook: p.facebook || "",
        website: p.website || "",
      });
    }
    setLoading(false);
  };

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    await db.entities.Profile.update(profile.id, { ...form, hide_socials: hideSocials });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const toggleHideSocials = async () => {
    const newVal = !hideSocials;
    setHideSocials(newVal);
  };

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <Loader2 className="animate-spin text-violet-400" size={28} />
    </div>
  );

  if (!profile) return (
    <div className="flex items-center justify-center h-screen">
      <p className="text-[#555] text-sm">Set up your profile first before adding social links.</p>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight mb-1">Social Links</h1>
          <p className="text-[#555] text-sm">Connect your other profiles so the community can find you everywhere</p>
        </div>
        <button
          onClick={toggleHideSocials}
          title={hideSocials ? "Show on public profile" : "Hide from public profile"}
          className={`flex items-center gap-2 border text-xs font-semibold px-3 py-2 rounded-xl transition-all ${
            hideSocials
              ? "bg-[#1a1a1a] border-[#2a2a2a] text-[#888]"
              : "bg-[#1a1a1a] border-[#2a2a2a] text-green-400"
          }`}
        >
          {hideSocials ? <EyeOff size={14} /> : <Eye size={14} />}
          {hideSocials ? "Hidden" : "Visible"}
        </button>
      </div>

      <div className="space-y-4 mb-8">
        {platforms.map(({ key, label, icon: Icon, iconColor, emoji, placeholder, prefix }) => {
          const value = form[key];
          const profileUrl = value ? (prefix && !value.startsWith("http") ? prefix + value.replace(/^@/, "") : value) : null;

          return (
            <div key={key} className="bg-[#111] border border-[#1e1e1e] rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-3">
                {Icon ? (
                  <Icon size={20} className={iconColor} />
                ) : (
                  <span className="text-lg">{emoji}</span>
                )}
                <span className="font-bold text-white text-sm">{label}</span>
                {value && profileUrl && (
                  <a href={profileUrl} target="_blank" rel="noopener noreferrer"
                    className="ml-auto text-xs text-violet-400 hover:text-violet-300 transition-colors">
                    View →
                  </a>
                )}
              </div>
              <div className="flex items-center gap-2">
                {prefix && (
                  <span className="text-[#444] text-xs whitespace-nowrap hidden sm:block">{prefix}</span>
                )}
                <input
                  value={value}
                  onChange={e => set(key, e.target.value)}
                  placeholder={placeholder}
                  className="flex-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-violet-600 transition-colors"
                />
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-bold py-4 rounded-2xl transition-all text-sm"
      >
        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
        {saved ? "Saved!" : saving ? "Saving..." : "Save Social Links"}
      </button>
    </div>
  );
}