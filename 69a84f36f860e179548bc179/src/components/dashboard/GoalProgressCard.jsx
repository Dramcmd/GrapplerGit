const catColors = {
  belt_promotion: "text-amber-400",
  competition: "text-red-400",
  technique: "text-blue-400",
  fitness: "text-green-400",
  consistency: "text-purple-400",
  other: "text-gray-400",
};

export default function GoalProgressCard({ goal }) {
  const pct = Math.min(100, Math.max(0, goal.progress || 0));
  const color = catColors[goal.category] || "text-gray-400";

  return (
    <div className="group">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-white text-xs font-semibold truncate pr-2">{goal.title}</span>
        <span className={`text-xs font-bold ${color}`}>{pct}%</span>
      </div>
      <div className="h-1.5 bg-[#1e1e1e] rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-violet-600 to-violet-400 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}