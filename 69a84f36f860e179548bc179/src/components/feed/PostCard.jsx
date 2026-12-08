const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState } from "react";

import { Heart, MessageCircle, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";

const beltColors = {
  white: "bg-white border border-gray-400",
  blue: "bg-blue-600",
  purple: "bg-purple-600",
  brown: "bg-amber-800",
  black: "bg-gray-900",
  coral: "bg-orange-400",
  red: "bg-red-600",
};

const categoryColors = {
  general: "text-[#666] bg-[#1a1a1a]",
  technique: "text-blue-400 bg-blue-950",
  competition: "text-red-400 bg-red-950",
  training: "text-green-400 bg-green-950",
  gear: "text-orange-400 bg-orange-950",
  nutrition: "text-purple-400 bg-purple-950",
};

export default function PostCard({ post, user, onUpdate }) {
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [commentsLoaded, setCommentsLoaded] = useState(false);

  const liked = post.likes?.includes(user?.email);

  const handleLike = async () => {
    if (!user) return;
    const likes = post.likes || [];
    const newLikes = liked ? likes.filter(e => e !== user.email) : [...likes, user.email];
    await db.entities.Post.update(post.id, { likes: newLikes });
    onUpdate();
  };

  const loadComments = async () => {
    if (!commentsLoaded) {
      const data = await db.entities.Comment.filter({ post_id: post.id }, "created_date", 50);
      setComments(data);
      setCommentsLoaded(true);
    }
    setShowComments(!showComments);
  };

  const handleComment = async () => {
    if (!commentText.trim() || !user) return;
    await db.entities.Comment.create({
      post_id: post.id,
      author_email: user.email,
      author_name: user.full_name,
      content: commentText.trim(),
    });
    await db.entities.Post.update(post.id, { comments_count: (post.comments_count || 0) + 1 });
    setCommentText("");
    const data = await db.entities.Comment.filter({ post_id: post.id }, "created_date", 50);
    setComments(data);
    onUpdate();
  };

  const handleDelete = async () => {
    if (user?.email !== post.author_email) return;
    await db.entities.Post.delete(post.id);
    onUpdate();
  };

  const formatTimestamp = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    // Older than 24h: show full date + time
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) +
      " · " + date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  };

  return (
    <div className="bg-[#111111] border border-[#1e1e1e] rounded-2xl overflow-hidden hover:border-[#2a2a2a] transition-all">
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <Link to={`${createPageUrl("PublicProfile")}?email=${post.author_email}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            {post.author_avatar ? (
              <img src={post.author_avatar} className="w-9 h-9 rounded-full object-cover" alt="" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#222] flex items-center justify-center text-sm font-bold text-[#555]">
                {post.author_name?.[0] || "?"}
              </div>
            )}
            <div>
              <div className="text-sm font-semibold text-white">{post.author_name || "Unknown"}</div>
              <div className="flex items-center gap-2">
                {post.author_belt && (
                  <div className="flex items-center gap-1">
                    <div className={`w-3 h-1.5 rounded-sm ${beltColors[post.author_belt] || "bg-white"}`} />
                    <span className="text-[11px] text-[#555] capitalize">{post.author_belt}</span>
                  </div>
                )}
                <span className="text-[11px] text-[#444]">{formatTimestamp(post.created_date)}</span>
              </div>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-semibold px-2 py-1 rounded-full capitalize ${categoryColors[post.category] || categoryColors.general}`}>
              {post.category}
            </span>
            {user?.email === post.author_email && (
              <button onClick={handleDelete} className="text-[#444] hover:text-red-500 transition-colors">
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>

        <p className="text-[#ccc] text-sm leading-relaxed">{post.content}</p>

        {post.image_url && (
          <img src={post.image_url} alt="" className="mt-3 rounded-xl w-full object-cover max-h-72" />
        )}

        <div className="flex items-center gap-5 mt-4 pt-3 border-t border-[#1a1a1a]">
          <button onClick={handleLike} className={`flex items-center gap-1.5 text-sm transition-all ${liked ? "text-red-500" : "text-[#555] hover:text-red-400"}`}>
            <Heart size={15} fill={liked ? "currentColor" : "none"} />
            <span className="text-xs">{post.likes?.length || 0}</span>
          </button>
          <button onClick={loadComments} className="flex items-center gap-1.5 text-sm text-[#555] hover:text-white transition-all">
            <MessageCircle size={15} />
            <span className="text-xs">{post.comments_count || 0}</span>
            {showComments ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
        </div>
      </div>

      {showComments && (
        <div className="border-t border-[#1a1a1a] bg-[#0d0d0d] p-4 space-y-3">
          {comments.map(c => (
            <div key={c.id} className="flex gap-2">
              <div className="w-7 h-7 rounded-full bg-[#222] flex items-center justify-center text-xs font-bold text-[#555] flex-shrink-0">
                {c.author_name?.[0] || "?"}
              </div>
              <div className="bg-[#1a1a1a] rounded-xl px-3 py-2 flex-1">
                <span className="text-xs font-semibold text-white">{c.author_name} </span>
                <span className="text-xs text-[#999]">{c.content}</span>
              </div>
            </div>
          ))}
          {user && (
            <div className="flex gap-2 mt-2">
              <div className="w-7 h-7 rounded-full bg-[#222] flex items-center justify-center text-xs font-bold text-[#555] flex-shrink-0">
                {user.full_name?.[0] || "?"}
              </div>
              <div className="flex-1 flex gap-2">
                <input
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleComment()}
                  placeholder="Add a comment..."
                  className="flex-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-3 py-2 text-xs text-white placeholder-[#444] outline-none"
                />
                <button onClick={handleComment} disabled={!commentText.trim()} className="bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white text-xs px-3 py-2 rounded-xl transition-all font-semibold">
                  Send
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}