import { Pencil, Trash2, RotateCcw } from "lucide-react";
import VideoEmbed from "./VideoEmbed";

const profColors = {
  learning: { badge: "bg-yellow-400/10 text-yellow-400 border-yellow-400/20", dot: "bg-yellow-400" },
  drilling: { badge: "bg-blue-400/10 text-blue-400 border-blue-400/20", dot: "bg-blue-400" },
  competent: { badge: "bg-green-400/10 text-green-400 border-green-400/20", dot: "bg-green-400" },
  sharp: { badge: "bg-violet-400/10 text-violet-400 border-violet-400/20", dot: "bg-violet-400" },
};

const catLabels = {
  guard: "Guard", passing: "Passing", takedown: "Takedown", submission: "Submission",
  escape: "Escape", sweep: "Sweep", mount: "Mount", back_control: "Back Control",
  leg_lock: "Leg Lock", other: "Other"
};

export default function TechniqueCard({ technique, onEdit, onDelete }) {
  const prof = profColors[technique.proficiency] || profColors.learning;

  return (
    <div className="bg-[#111] border border-[#1e1e1e] rounded-2xl p-5 hover:border-[#2a2a2a] transition-all group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0 pr-2">
          <h3 className="text-white font-bold text-sm truncate">{technique.name}</h3>
          {technique.position && (
            <p className="text-[#555] text-xs mt-0.5">{technique.position}</p>
          )}
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={onEdit} className="p-1.5 rounded-lg bg-[#1a1a1a] text-[#666] hover:text-white transition-colors">
            <Pencil size={12} />
          </button>
          <button onClick={onDelete} className="p-1.5 rounded-lg bg-[#1a1a1a] text-[#666] hover:text-red-400 transition-colors">
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <span className="px-2 py-0.5 rounded-full bg-[#1a1a1a] text-[#666] text-xs border border-[#2a2a2a]">
          {catLabels[technique.category] || technique.category}
        </span>
        <span className={`px-2 py-0.5 rounded-full text-xs border capitalize ${prof.badge}`}>
          {technique.proficiency}
        </span>
      </div>

      {technique.description && (
        <p className="text-[#555] text-xs leading-relaxed line-clamp-2">{technique.description}</p>
      )}

      <VideoEmbed url={technique.video_url} />

      {technique.times_drilled > 0 && (
        <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-[#1e1e1e]">
          <RotateCcw size={11} className="text-[#444]" />
          <span className="text-[#444] text-xs">{technique.times_drilled} drills</span>
        </div>
      )}
    </div>
  );
}