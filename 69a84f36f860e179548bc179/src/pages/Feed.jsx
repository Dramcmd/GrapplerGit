const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from "react";

import PostCard from "@/components/feed/PostCard";
import CreatePost from "@/components/feed/CreatePost";
import { Loader2 } from "lucide-react";

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [filter, setFilter] = useState("all");

  const categories = ["all", "general", "technique", "competition", "training", "gear", "nutrition"];

  useEffect(() => {
    db.auth.me().then(u => {
      setUser(u);
      db.entities.Profile.filter({ user_email: u.email }, "-created_date", 1).then(profiles => {
        if (profiles.length > 0) setProfile(profiles[0]);
      });
    }).catch(() => {});
    loadPosts();
  }, []);

  const loadPosts = async () => {
    setLoading(true);
    const data = await db.entities.Post.list("-created_date", 30);
    setPosts(data);
    setLoading(false);
  };

  const filtered = filter === "all" ? posts : posts.filter(p => p.category === filter);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-white tracking-tight mb-1">Feed</h1>
        <p className="text-[#555] text-sm">What's happening on the mats</p>
      </div>

      {user && <CreatePost user={user} profile={profile} onPosted={loadPosts} />}

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all capitalize ${
              filter === cat
                ? "bg-violet-600 text-white"
                : "bg-[#1a1a1a] text-[#666] hover:text-white border border-[#2a2a2a]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-violet-400" size={28} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-[#444]">
          <p className="text-lg font-semibold">No posts yet</p>
          <p className="text-sm mt-1">Be the first to share something</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(post => (
            <PostCard key={post.id} post={post} user={user} onUpdate={loadPosts} />
          ))}
        </div>
      )}
    </div>
  );
}