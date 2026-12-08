import { format } from "date-fns";
import { Clock, MapPin, User, Check, X } from "lucide-react";

const typeLabels = {
  sparring: "Sparring", drilling: "Drilling", positional: "Positional",
  open_mat: "Open Mat", technique_study: "Technique Study"
};

const statusColors = {
  open: "bg-green-500/10 text-green-400 border-green-500/20",
  matched: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  completed: "bg-[#1e1e1e] text-[#555] border-[#2a2a2a]",
  cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
};

const beltColors = {
  white: "bg-white", blue: "bg-blue-600", purple: "bg-purple-600",
  brown: "bg-amber-800", black: "bg-gray-900", coral: "bg-orange-400", red: "bg-red-600"
};

export default function SessionCard({ session, user, onJoin, onComplete, onCancel, isOwner }) {
  const isHost = session.host_email === user?.email;
  const isPartner = session.partner_email === user?.email;
  const canJoin = session.status === "open" && !isHost;
  const canComplete = session.status === "matched" && (isHost || isPartner);
  const canCancel = (session.status === "open" || session.status === "matched") && (isHost || isPartner);

  return (
    <div className="bg-[#111] border border-[#1e1e1e] rounded-2xl p-5 hover:border-[#2a2a2a] transition-all flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-white font-bold text-sm">{session.title}</h3>
          <span className="text-[#555] text-xs capitalize">{typeLabels[session.session_type] || session.session_type}</span>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border capitalize flex-shrink-0 ${statusColors[session.status]}`}>
          {session.status}
        </span>
      </div>

      <div className="space-y-2">
        {session.session_date && (
          <div className="flex items-center gap-2 text-[#666] text-xs">
            <Clock size={12} />
            <span>{format(new Date(session.session_date), "EEEE, MMM d")}{session.session_time ? ` · ${session.session_time}` : ""}</span>
            {session.duration_minutes && <span>· {session.duration_minutes}min</span>}
          </div>
        )}
        {session.location && (
          <div className="flex items-center gap-2 text-[#666] text-xs">
            <MapPin size={12} />
            <span>{session.location}</span>
          </div>
        )}
      </div>

      {/* Host */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-[#1e1e1e] flex items-center justify-center">
            <User size={12} className="text-[#555]" />
          </div>
          <div>
            <div className="text-white text-xs font-semibold">{session.host_name || "Unknown"}</div>
            {session.host_belt && (
              <div className="flex items-center gap-1 mt-0.5">
                <div className={`w-2.5 h-1.5 rounded-sm ${beltColors[session.host_belt] || "bg-white"}`} />
                <span className="text-[#444] text-xs capitalize">{session.host_belt}</span>
              </div>
            )}
          </div>
        </div>
        {session.partner_name && (
          <>
            <span className="text-[#333] text-xs mx-1">vs</span>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#1e1e1e] flex items-center justify-center">
                <User size={12} className="text-[#555]" />
              </div>
              <div>
                <div className="text-white text-xs font-semibold">{session.partner_name}</div>
                {session.partner_belt && (
                  <div className="flex items-center gap-1 mt-0.5">
                    <div className={`w-2.5 h-1.5 rounded-sm ${beltColors[session.partner_belt] || "bg-white"}`} />
                    <span className="text-[#444] text-xs capitalize">{session.partner_belt}</span>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {session.notes && (
        <p className="text-[#555] text-xs border-t border-[#1e1e1e] pt-3">{session.notes}</p>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        {canJoin && (
          <button
            onClick={() => onJoin(session)}
            className="flex-1 py-2 bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold rounded-xl transition-all"
          >
            Join Session
          </button>
        )}
        {canComplete && (
          <button
            onClick={() => onComplete(session)}
            className="flex-1 py-2 bg-green-600/20 hover:bg-green-600/30 text-green-400 text-xs font-semibold rounded-xl transition-all border border-green-600/20 flex items-center justify-center gap-1.5"
          >
            <Check size={13} />
            Complete
          </button>
        )}
        {canCancel && (
          <button
            onClick={() => onCancel(session)}
            className="py-2 px-3 bg-[#1a1a1a] hover:bg-[#222] text-[#666] text-xs font-semibold rounded-xl transition-all flex items-center gap-1"
          >
            <X size={13} />
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}