const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState } from "react";

import { Send, Image, X } from "lucide-react";

const beltColors = {
  white: "bg-white border border-gray-300",
  blue: "bg-blue-600",
  purple: "bg-purple-600",
  brown: "bg-amber-800",
  black: "bg-gray-900",
  coral: "bg-orange-400",
  red: "bg-red-600",
};

export default function CreatePost({ user, profile, onPosted }) {
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("general");
  const [imageUrl, setImageUrl] = useState("");
  const [showImageInput, setShowImageInput] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim()) return;
    setLoading(true);
    await db.entities.Post.create({
      author_email: user.email,
      author_name: profile?.display_name || user.full_name,
      author_belt: profile?.belt || "white",
      author_avatar: profile?.avatar_url || "",
      content: content.trim(),
      category,
      image_url: imageUrl || "",
      likes: [],
      comments_count: 0,
    });
    setContent("");
    setImageUrl("");
    setShowImageInput(false);
    setLoading(false);
    onPosted();
  };

  return (
    <div className="bg-[#111111] border border-[#1e1e1e] rounded-2xl p-4 mb-6">
      <div className="flex gap-3">
        {profile?.avatar_url ? (
          <img src={profile.avatar_url} className="w-10 h-10 rounded-full object-cover flex-shrink-0" alt="" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-[#222] flex items-center justify-center text-sm font-bold text-[#555] flex-shrink-0">
            {user?.full_name?.[0] || "?"}
          </div>
        )}
        <div className="flex-1">
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Share something with the community..."
            rows={3}
            className="w-full bg-transparent text-white placeholder-[#444] text-sm resize-none outline-none border-b border-[#1e1e1e] pb-3 focus:border-[#333] transition-colors"
          />
          {showImageInput && (
            <div className="flex items-center gap-2 mt-2">
              <input
                type="text"
                value={imageUrl}
                onChange={e => setImageUrl(e.target.value)}
                placeholder="Paste image URL..."
                className="flex-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-white placeholder-[#444] outline-none"
              />
              <button onClick={() => { setShowImageInput(false); setImageUrl(""); }} className="text-[#555] hover:text-white">
                <X size={16} />
              </button>
            </div>
          )}
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-2">
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="bg-[#1a1a1a] border border-[#2a2a2a] text-[#888] text-xs rounded-lg px-2 py-1.5 outline-none capitalize"
              >
                {["general","technique","competition","training","gear","nutrition"].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <button onClick={() => setShowImageInput(!showImageInput)} className="text-[#555] hover:text-white transition-colors">
                <Image size={16} />
              </button>
            </div>
            <button
              onClick={handleSubmit}
              disabled={!content.trim() || loading}
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all"
            >
              <Send size={13} />
              Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}