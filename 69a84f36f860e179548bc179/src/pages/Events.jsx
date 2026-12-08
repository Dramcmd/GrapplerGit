const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from "react";

import { Calendar, MapPin, ExternalLink, Newspaper, Loader2, RefreshCw, Plus, X } from "lucide-react";

const giColors = {
  "Gi": "bg-blue-900 text-blue-300",
  "No-Gi": "bg-orange-900 text-orange-300",
  "Both": "bg-purple-900 text-purple-300",
};

const sampleEvents = [
  {
    id: "e1",
    name: "IBJJF Pan Championship 2026",
    organizer: "IBJJF",
    date: "2026-03-24",
    city: "Kissimmee",
    country: "USA",
    gi_nogi: "Gi",
    registration_url: "https://ibjjf.com/events/pan-ibjjf-jiu-jitsu-championship-2026",
    description: "March 24–29 at Silver Spurs Arena, Osceola Heritage Park. One of the biggest IBJJF gi tournaments of the year, open to all belt levels.",
    is_featured: true,
  },
  {
    id: "e2",
    name: "Finishers Women's Survivor Series 2",
    organizer: "Finishers Sub Only",
    date: "2026-03-22",
    city: "East Coast",
    country: "USA",
    gi_nogi: "No-Gi",
    registration_url: "https://smoothcomp.com/en/federation/finishers",
    description: "Women's submission-only event. EBI overtime rules — no points, no decisions, finish or go to OT.",
    is_featured: false,
  },
  {
    id: "e3",
    name: "Finishers Kombat 7",
    organizer: "Finishers Sub Only",
    date: "2026-04-26",
    city: "East Coast",
    country: "USA",
    gi_nogi: "No-Gi",
    registration_url: "http://finishersjiujitsu.com",
    description: "Submission-only invitational. EBI overtime rules — finish or go to overtime. Cash prizes.",
    is_featured: false,
  },
  {
    id: "e4",
    name: "ADCC West Coast Trials 2026",
    organizer: "ADCC",
    date: "2026-04-18",
    city: "Pomona",
    country: "USA",
    gi_nogi: "No-Gi",
    registration_url: "https://adcc.smoothcomp.com/en/event/22519",
    description: "April 18–19 at Fairplex, Expo Hall 9. Qualify for the 2026 ADCC World Championships in Kraków, Poland.",
    is_featured: true,
  },
  {
    id: "e5",
    name: "Finishers Money in the Bank (3v3)",
    organizer: "Finishers Sub Only",
    date: "2026-05-16",
    city: "East Coast",
    country: "USA",
    gi_nogi: "No-Gi",
    registration_url: "http://finishersjiujitsu.com",
    description: "3v3 team submission-only format with cash prizes. One of Finishers' most exciting event formats.",
    is_featured: false,
  },
  {
    id: "e6",
    name: "IBJJF World Championship 2026",
    organizer: "IBJJF",
    date: "2026-06-01",
    city: "Long Beach",
    country: "USA",
    gi_nogi: "Gi",
    registration_url: "https://ibjjf.com/events/calendar",
    description: "The most prestigious gi jiu-jitsu tournament in the world. All belts, all age divisions.",
    is_featured: true,
  },
  {
    id: "e7",
    name: "ADCC Amateur World Championship 2026",
    organizer: "ADCC",
    date: "2026-09-11",
    city: "Kraków",
    country: "Poland",
    gi_nogi: "No-Gi",
    registration_url: "https://smoothcomp.com/en/event/29650",
    description: "September 11 at TAURON Arena. The biggest ADCC amateur event of the year alongside the Pro Worlds.",
    is_featured: true,
  },
  {
    id: "e8",
    name: "IBJJF No-Gi World Championship 2026",
    organizer: "IBJJF",
    date: "2026-12-12",
    city: "Las Vegas",
    country: "USA",
    gi_nogi: "No-Gi",
    registration_url: "https://ibjjf.com/events/calendar",
    description: "The biggest IBJJF no-gi event of the year, open to all belts and age divisions.",
    is_featured: false,
  },
];

export default function Events() {
  const [events, setEvents] = useState([]);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingNews, setLoadingNews] = useState(false);
  const [activeTab, setActiveTab] = useState("events");
  const [filter, setFilter] = useState("all");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEvent, setNewEvent] = useState({ name: "", organizer: "", date: "", city: "", country: "", gi_nogi: "No-Gi", registration_url: "", description: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    if (activeTab === "news" && news.length === 0) {
      loadNews();
    }
  }, [activeTab]);

  const loadEvents = async () => {
    setLoading(true);
    const dbEvents = await db.entities.Competition.list("date", 50);
    // Combine DB events with sample events if DB is empty
    const combined = dbEvents.length > 0 ? dbEvents : sampleEvents;
    setEvents(combined);
    setLoading(false);
  };

  const loadNews = async () => {
    setLoadingNews(true);
    const result = await db.integrations.Core.InvokeLLM({
      prompt: `Search the internet right now (March 2026) for the latest BJJ and grappling news. Check smoothcomp.com/en/events/upcoming for new event announcements, and the social media accounts of FloGrappling (@flograppling on Instagram/Twitter), ADCC (@adcombat), IBJJF (@ibjjf), Finishers Sub Only (@finishers_subonly), Fury Pro Grappling (@furyprograppling / cffc.tv), Who's Number One (WNO), and top BJJ athletes. Find 8 real, current news items from the last 30 days: competition results, new event announcements with Smoothcomp registration links when available, athlete signings/transfers, and match highlights. Be specific with names, dates, and results. Include the source (e.g. "FloGrappling Instagram", "smoothcomp.com", "ADCC Twitter").`,
      add_context_from_internet: true,
      response_json_schema: {
        type: "object",
        properties: {
          articles: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                summary: { type: "string" },
                category: { type: "string" },
                date: { type: "string" },
                source: { type: "string" },
              }
            }
          }
        }
      }
    });
    setNews(result.articles || []);
    setLoadingNews(false);
  };

  const handleAddEvent = async (e) => {
    e.preventDefault();
    setSaving(true);
    await db.entities.Competition.create(newEvent);
    setNewEvent({ name: "", organizer: "", date: "", city: "", country: "", gi_nogi: "No-Gi", registration_url: "", description: "" });
    setShowAddForm(false);
    await loadEvents();
    setSaving(false);
  };

  const filtered = filter === "all" ? events : events.filter(e => e.gi_nogi === filter);

  const formatDate = (d) => {
    if (!d) return "";
    const date = new Date(d);
    return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-white tracking-tight mb-1">Events & News</h1>
        <p className="text-[#555] text-sm">Stay up to date with the BJJ world</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#111] border border-[#1e1e1e] rounded-xl p-1 mb-6">
        {[
          { id: "events", label: "Upcoming Events", icon: Calendar },
          { id: "news", label: "BJJ News", icon: Newspaper },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              activeTab === tab.id ? "bg-violet-600 text-white" : "text-[#555] hover:text-white"
            }`}
          >
            <tab.icon size={15} />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "events" && (
        <div>
          {/* Filter + Add Button */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex gap-2">
            {["all", "Gi", "No-Gi", "Both"].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  filter === f ? "bg-violet-600 text-white" : "bg-[#111] border border-[#1e1e1e] text-[#666] hover:text-white"
                }`}
              >
                {f === "all" ? "All" : f}
              </button>
            ))}
          </div>
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold rounded-full transition-all"
            >
              <Plus size={13} /> Add Event
            </button>
          </div>

          {/* Add Event Form Modal */}
          {showAddForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setShowAddForm(false)}>
              <div className="bg-[#111] border border-[#1e1e1e] rounded-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-white font-black text-lg">Add Event</h2>
                  <button onClick={() => setShowAddForm(false)} className="text-[#555] hover:text-white"><X size={20} /></button>
                </div>
                <form onSubmit={handleAddEvent} className="space-y-3">
                  <input required placeholder="Event Name" value={newEvent.name} onChange={e => setNewEvent({...newEvent, name: e.target.value})} className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] focus:outline-none focus:border-[#333]" />
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="Organizer" value={newEvent.organizer} onChange={e => setNewEvent({...newEvent, organizer: e.target.value})} className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] focus:outline-none focus:border-[#333]" />
                    <select value={newEvent.gi_nogi} onChange={e => setNewEvent({...newEvent, gi_nogi: e.target.value})} className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm focus:outline-none focus:border-[#333]">
                      <option value="Gi">Gi</option>
                      <option value="No-Gi">No-Gi</option>
                      <option value="Both">Both</option>
                    </select>
                  </div>
                  <input required type="date" value={newEvent.date} onChange={e => setNewEvent({...newEvent, date: e.target.value})} className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm focus:outline-none focus:border-[#333]" />
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="City" value={newEvent.city} onChange={e => setNewEvent({...newEvent, city: e.target.value})} className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] focus:outline-none focus:border-[#333]" />
                    <input placeholder="Country" value={newEvent.country} onChange={e => setNewEvent({...newEvent, country: e.target.value})} className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] focus:outline-none focus:border-[#333]" />
                  </div>
                  <input placeholder="Registration URL (optional)" value={newEvent.registration_url} onChange={e => setNewEvent({...newEvent, registration_url: e.target.value})} className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] focus:outline-none focus:border-[#333]" />
                  <textarea placeholder="Description (optional)" value={newEvent.description} onChange={e => setNewEvent({...newEvent, description: e.target.value})} rows={2} className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl text-white text-sm placeholder-[#444] focus:outline-none focus:border-[#333] resize-none" />
                  <div className="flex gap-3 pt-1">
                    <button type="button" onClick={() => setShowAddForm(false)} className="flex-1 py-2.5 bg-[#1a1a1a] text-[#666] rounded-xl text-sm font-semibold hover:bg-[#222] transition-all">Cancel</button>
                    <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-semibold transition-all disabled:opacity-50">{saving ? "Saving..." : "Add Event"}</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-16"><Loader2 className="animate-spin text-violet-400" size={28} /></div>
          ) : (
            <div className="space-y-4">
              {filtered.map(event => (
                <div key={event.id} className={`bg-[#111] border rounded-2xl overflow-hidden hover:border-[#2a2a2a] transition-all ${event.is_featured ? "border-violet-900" : "border-[#1e1e1e]"}`}>
                  {event.is_featured && (
                    <div className="bg-violet-600 px-4 py-1.5 text-xs font-bold text-white">⭐ FEATURED EVENT</div>
                  )}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <h3 className="font-bold text-white text-base">{event.name}</h3>
                        <p className="text-[#555] text-xs mt-0.5">{event.organizer}</p>
                      </div>
                      {event.gi_nogi && (
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-lg whitespace-nowrap ${giColors[event.gi_nogi] || "bg-[#1a1a1a] text-[#666]"}`}>
                          {event.gi_nogi}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-3 text-xs text-[#666] mb-3">
                      <span className="flex items-center gap-1"><Calendar size={11} /> {formatDate(event.date)}</span>
                      {(event.city || event.location) && (
                        <span className="flex items-center gap-1"><MapPin size={11} /> {event.city ? `${event.city}, ${event.country}` : event.location}</span>
                      )}
                    </div>

                    {event.description && (
                      <p className="text-[#888] text-sm mb-4 leading-relaxed">{event.description}</p>
                    )}

                    {event.registration_url && (
                      <a
                        href={event.registration_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all"
                      >
                        Register Now <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "news" && (
        <div>
          {loadingNews ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 className="animate-spin text-violet-400" size={28} />
              <p className="text-[#555] text-sm">Fetching latest BJJ news...</p>
            </div>
          ) : news.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-[#555]">Failed to load news.</p>
              <button onClick={loadNews} className="mt-3 flex items-center gap-2 mx-auto text-violet-400 hover:text-violet-300 text-sm font-semibold">
                <RefreshCw size={14} /> Try again
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-[#444]">AI-powered news summary</p>
                <button onClick={loadNews} className="flex items-center gap-1.5 text-[#555] hover:text-white text-xs transition-colors">
                  <RefreshCw size={12} /> Refresh
                </button>
              </div>
              {news.map((article, i) => (
                <div key={i} className="bg-[#111] border border-[#1e1e1e] rounded-2xl p-5 hover:border-[#2a2a2a] transition-all">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="font-bold text-white text-sm leading-snug">{article.title}</h3>
                    {article.category && (
                      <span className="text-[10px] font-semibold text-violet-400 bg-violet-950 px-2 py-0.5 rounded-full whitespace-nowrap">{article.category}</span>
                    )}
                  </div>
                  <p className="text-[#888] text-sm leading-relaxed">{article.summary}</p>
                  <div className="flex items-center gap-3 mt-2">
                    {article.date && <p className="text-xs text-[#444]">{article.date}</p>}
                    {article.source && <p className="text-xs text-[#555]">via {article.source}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}