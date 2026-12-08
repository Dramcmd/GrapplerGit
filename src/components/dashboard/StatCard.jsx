const colorMap = {
  red: { text: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/20" },
  blue: { text: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20" },
  purple: { text: "text-purple-500", bg: "bg-purple-500/10", border: "border-purple-500/20" },
  amber: { text: "text-amber-500", bg: "bg-amber-500/10", border: "border-amber-500/20" },
};

export default function StatCard({ icon: Icon, label, value, color = "red", suffix }) {
  const c = colorMap[color] || colorMap.red;
  return (
    <div className={`bg-[#111] border ${c.border} rounded-2xl p-5`}>
      <div className={`w-9 h-9 ${c.bg} rounded-xl flex items-center justify-center mb-4`}>
        <Icon size={18} className={c.text} />
      </div>
      <div className="flex items-end gap-1">
        <span className="text-3xl font-black text-white">{value}</span>
        {suffix && <span className={`text-sm font-semibold ${c.text} mb-1`}>{suffix}</span>}
      </div>
      <div className="text-[#555] text-xs mt-1">{label}</div>
    </div>
  );
}