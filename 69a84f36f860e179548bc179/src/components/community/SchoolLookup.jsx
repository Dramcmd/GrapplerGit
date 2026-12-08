const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState } from "react";

import { Search, Loader2, MapPin, Globe, ExternalLink } from "lucide-react";

export default function SchoolLookup() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    const data = await db.integrations.Core.InvokeLLM({
      prompt: `Search the internet for official Brazilian Jiu-Jitsu (BJJ) schools and academies matching this query: "${query}". Return up to 8 real, verified academies with their details. Only include real gyms with actual addresses. Include well-known affiliations like Gracie, Alliance, Atos, Checkmat, 10th Planet, etc. when relevant.`,
      add_context_from_internet: true,
      response_json_schema: {
        type: "object",
        properties: {
          schools: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                affiliation: { type: "string" },
                address: { type: "string" },
                city: { type: "string" },
                country: { type: "string" },
                website: { type: "string" },
                description: { type: "string" },
                head_instructor: { type: "string" }
              }
            }
          }
        }
      }
    });
    setResults(data.schools || []);
    setLoading(false);
  };

  return (
    <div>
      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#444]" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search by city, name, or affiliation..."
            className="w-full bg-[#111] border border-[#1e1e1e] rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-[#444] outline-none focus:border-[#333] transition-colors"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all"
        >
          {loading ? <Loader2 size={15} className="animate-spin" /> : "Search"}
        </button>
      </form>

      {loading && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 className="animate-spin text-violet-400" size={28} />
          <p className="text-[#555] text-sm">Looking up schools...</p>
        </div>
      )}

      {!loading && searched && results.length === 0 && (
        <div className="text-center py-16 text-[#444]">
          <p className="text-lg font-semibold">No schools found</p>
          <p className="text-sm mt-1">Try a different city or school name</p>
        </div>
      )}

      {!loading && !searched && (
        <div className="text-center py-16 text-[#444]">
          <div className="text-5xl mb-3">🥋</div>
          <p className="font-semibold text-white">Find a BJJ School</p>
          <p className="text-sm mt-1">Search by city, name, or affiliation (e.g. "Gracie New York")</p>
        </div>
      )}

      <div className="space-y-4">
        {results.map((school, i) => (
          <div key={i} className="bg-[#111] border border-[#1e1e1e] rounded-2xl p-5 hover:border-[#2a2a2a] transition-all">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <h3 className="font-bold text-white text-base">{school.name}</h3>
                {school.affiliation && (
                  <span className="text-xs text-violet-400 font-semibold bg-violet-950 px-2 py-0.5 rounded-full">{school.affiliation}</span>
                )}
              </div>
              {school.website && (
                <a href={school.website.startsWith("http") ? school.website : `https://${school.website}`} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-[#555] hover:text-white transition-colors">
                  <ExternalLink size={13} />
                </a>
              )}
            </div>
            {school.head_instructor && (
              <p className="text-xs text-[#666] mb-1">Head Instructor: <span className="text-[#888]">{school.head_instructor}</span></p>
            )}
            {(school.address || school.city) && (
              <p className="flex items-center gap-1 text-xs text-[#555] mb-2">
                <MapPin size={11} /> {[school.address, school.city, school.country].filter(Boolean).join(", ")}
              </p>
            )}
            {school.description && (
              <p className="text-sm text-[#888] leading-relaxed">{school.description}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}