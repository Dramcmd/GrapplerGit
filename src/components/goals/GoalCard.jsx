import { Pencil, Trash2, CheckCircle2, Calendar } from "lucide-react";
import { format } from "date-fns";

const catColors = {
  belt_promotion: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  competition: "text-violet-400 bg-violet-400/10 border-violet-400/20",
  technique: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  fitness: "text-green-400 bg-green-400/10 border-green-400/20",
  consistency: "text-purple-400 bg-purple-400/10 border-purple-400/20",
  other: "text-gray-400 bg-gray-400/10 border-gray-400/20",
};

export default function GoalCard({ goal, onEdit, onDelete, onUpdateProgress, onComplete }) {
  const pct = Math.min(100, Math.max(0, goal.progress || 0));
  const color = catColors[goal.category] || catColors.other;
  const isCompleted = goal.status === "completed";

  return (
    <div className={`bg-[#111] border border-[#1e1e1e] rounded-2xl p-5 transition-all ${isCompleted ? "opacity-60" : "hover:border-[#2a2a2a]"}`}>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className={`text-white font-bold text-sm ${isCompleted ? "line-through text-[#555]" : ""}`}>{goal.title}</h3>
            {isCompleted && <CheckCircle2 size={14} className="text-green-400 flex-shrink-0" />}
          </div>
          {goal.description && <p className="text-[#555] text-xs">{goal.description}</p>}
        </div>
        <div className="flex gap-1 flex-shrink-0">
          {!isCompleted && (
            <button onClick={() => onComplete(goal)} className="p-1.5 rounded-lg bg-[#1a1a1a] text-[#666] hover:text-green-400 transition-colors" title="Mark complete">
              <CheckCircle2 size={12} />
            </button>
          )}
          <button onClick={onEdit} className="p-1.5 rounded-lg bg-[#1a1a1a] text-[#666] hover:text-white transition-colors">
            <Pencil size={12} />
          </button>
          <button onClick={onDelete} className="p-1.5 rounded-lg bg-[#1a1a1a] text-[#666] hover:text-red-400 transition-colors">
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <span className={`px-2.5 py-0.5 rounded-full text-xs border capitalize ${color}`}>
          {goal.category?.replace("_", " ")}
        </span>
        {goal.target_date && (
          <span className="flex items-center gap-1 text-[#555] text-xs">
            <Calendar size={11} />
            {format(new Date(goal.target_date), "MMM d, yyyy")}
          </span>
        )}
      </div>

      {/* Progress Bar */}
      {!isCompleted && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[#555] text-xs">Progress</span>
            <span className="text-white text-xs font-bold">{pct}%</span>
          </div>
          <div className="h-2 bg-[#1a1a1a] rounded-full overflow-hidden mb-3">
            <div
              className="h-full bg-gradient-to-r from-violet-600 to-violet-400 rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={pct}
            onChange={e => onUpdateProgress(goal, Number(e.target.value))}
            className="w-full h-1 appearance-none bg-transparent cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-red-500"
          />
        </div>
      )}

      {isCompleted && (
        <div className="flex items-center gap-2 text-green-400 text-xs font-semibold">
          <CheckCircle2 size={13} />
          Goal achieved!
        </div>
      )}
    </div>
  );
}