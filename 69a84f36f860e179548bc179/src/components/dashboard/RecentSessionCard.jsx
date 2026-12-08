import { format } from "date-fns";
import { Clock, MapPin } from "lucide-react";

const typeLabels = {
  sparring: "Sparring", drilling: "Drilling", positional: "Positional",
  open_mat: "Open Mat", technique_study: "Technique Study"
};

export default function RecentSessionCard({ session, userEmail }) {
  const partnerName = session.host_email === userEmail ? session.partner_name : session.host_name;
  return (
    <div className="flex items-center gap-3 p-3 bg-[#0a0a0a] rounded-xl border border-[#1e1e1e]">
      <div className="w-8 h-8 bg-violet-600/10 border border-violet-600/20 rounded-lg flex items-center justify-center flex-shrink-0">
        <Clock size={14} className="text-violet-400" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-white text-xs font-semibold truncate">{session.title}</div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[#444] text-xs">{typeLabels[session.session_type] || session.session_type}</span>
          {partnerName && <span className="text-[#333] text-xs">· {partnerName}</span>}
        </div>
      </div>
      <div className="text-[#444] text-xs flex-shrink-0">
        {session.session_date ? format(new Date(session.session_date), "MMM d") : ""}
      </div>
    </div>
  );
}