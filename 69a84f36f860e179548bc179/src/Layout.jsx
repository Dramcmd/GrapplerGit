const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { useState, useEffect } from "react";

import { Home, Users, Trophy, Calendar, User, Menu, X, Award, Share2, LayoutDashboard, Target, BookOpen, Dumbbell } from "lucide-react";

const navItems = [
  { label: "Dashboard", page: "Dashboard", icon: LayoutDashboard },
  { label: "Feed", page: "Feed", icon: Home },
  { label: "Sessions", page: "Sessions", icon: Dumbbell },
  { label: "Techniques", page: "Techniques", icon: BookOpen },
  { label: "Goals", page: "Goals", icon: Target },
  { label: "Community", page: "Community", icon: Users },
  { label: "Highlights", page: "Compete", icon: Trophy },
  { label: "Events", page: "Events", icon: Calendar },
  { label: "Socials", page: "SocialLinks", icon: Share2 },
  { label: "Profile", page: "MyProfile", icon: User },
];

const beltColors = {
  white: "bg-white border border-gray-300",
  blue: "bg-blue-600",
  purple: "bg-purple-600",
  brown: "bg-amber-800",
  black: "bg-gray-900",
  coral: "bg-orange-400",
  red: "bg-violet-600",
};

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    db.auth.me().then(u => {
      setUser(u);
      db.entities.Profile.filter({ user_email: u.email }, "-created_date", 1).then(profiles => {
        if (profiles.length > 0) setProfile(profiles[0]);
      });
    }).catch(() => {});
  }, []);

  const isActive = (page) => currentPageName === page;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        * { font-family: 'Inter', sans-serif; }
        .belt-bar { height: 3px; border-radius: 2px; }
        .nav-glow:hover { box-shadow: 0 0 20px rgba(124, 58, 237, 0.3); }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 4px; }
      `}</style>

      {/* Desktop Sidebar */}
      <div className="hidden lg:flex fixed left-0 top-0 h-full w-64 flex-col bg-[#111111] border-r border-[#1e1e1e] z-50">
        <div className="p-6 border-b border-[#1e1e1e]">
          <Link to={createPageUrl("Dashboard")} className="flex items-center gap-3">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-black text-sm">BJJ</span>
            </div>
            <div>
              <div className="font-black text-white text-lg leading-none tracking-tight">Grappler</div>
              <div className="text-[#555] text-xs mt-0.5">Jiu-Jitsu Network</div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ label, page, icon: Icon }) => (
            <Link
              key={page}
              to={createPageUrl(page)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 nav-glow ${
                isActive(page)
                  ? "bg-violet-600 text-white font-semibold"
                  : "text-[#888] hover:text-white hover:bg-[#1a1a1a]"
              }`}
            >
              <Icon size={18} />
              <span className="text-sm">{label}</span>
            </Link>
          ))}
        </nav>

        {user && (
          <div className="p-4 border-t border-[#1e1e1e]">
            <Link to={createPageUrl("MyProfile")} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#1a1a1a] transition-all">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} className="w-9 h-9 rounded-full object-cover" alt="" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#222] flex items-center justify-center text-sm font-bold text-[#888]">
                  {user.full_name?.[0] || "?"}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-white truncate">{user.full_name}</div>
                {profile && (
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className={`w-3 h-2 rounded-sm ${beltColors[profile.belt] || "bg-white"}`} />
                    <span className="text-xs text-[#666] capitalize">{profile.belt} Belt</span>
                  </div>
                )}
              </div>
            </Link>
          </div>
        )}
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-[#111111] border-b border-[#1e1e1e] px-4 py-3 flex items-center justify-between">
        <Link to={createPageUrl("Dashboard")} className="flex items-center gap-2">
          <div className="w-7 h-7 bg-violet-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-black text-xs">BJJ</span>
          </div>
          <span className="font-black text-white text-base tracking-tight">Grappler</span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-white font-black text-sm tracking-tight">Jiu-JitsYOU</span>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="text-[#888] hover:text-white">
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/80" onClick={() => setMobileOpen(false)}>
          <div className="absolute left-0 top-0 h-full w-64 bg-[#111111] border-r border-[#1e1e1e] pt-16 p-4 space-y-1" onClick={e => e.stopPropagation()}>
            {navItems.map(({ label, page, icon: Icon }) => (
              <Link
                key={page}
                to={createPageUrl(page)}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive(page)
                    ? "bg-violet-600 text-white font-semibold"
                    : "text-[#888] hover:text-white hover:bg-[#1a1a1a]"
                }`}
              >
                <Icon size={18} />
                <span className="text-sm">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Bottom Nav */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#111111] border-t border-[#1e1e1e] flex">
        {navItems.map(({ label, page, icon: Icon }) => (
          <Link
            key={page}
            to={createPageUrl(page)}
            className={`flex-1 flex flex-col items-center py-3 gap-1 transition-all ${
              isActive(page) ? "text-violet-400" : "text-[#555]"
            }`}
          >
            <Icon size={20} />
            <span className="text-[10px] font-medium">{label}</span>
          </Link>
        ))}
      </div>

      {/* Main Content */}
      <div className="lg:pl-64">
        <div className="min-h-screen pt-14 lg:pt-0 pb-20 lg:pb-0">
          {children}
        </div>
      </div>
    </div>
  );
}