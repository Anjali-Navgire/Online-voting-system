import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Shield, Users, BarChart3, LogOut,
  CheckCircle2, XCircle, Clock, Trash2,
  AlertCircle, Eye, Filter, Trophy, Vote
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const STATUS_STYLES = {
  pending:  { color: "text-amber-400",   bg: "bg-amber-500/10  border-amber-500/20"   },
  approved: { color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
  rejected: { color: "text-red-400",     bg: "bg-red-500/10    border-red-500/20"      },
};

const POSITION_ICONS = ["🏛️","🤝","📋","💰","⚽","🎭"];

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [candidates, setCandidates]   = useState([]);
  const [results, setResults]         = useState([]);
  const [allUsers, setAllUsers]       = useState([]);
  const [filter, setFilter]           = useState("all");
  const [loading, setLoading]         = useState(false);
  const [actionMsg, setActionMsg]     = useState({ type: "", text: "" });
  const [activeTab, setActiveTab]     = useState("candidates");
  const [expandedId, setExpandedId]   = useState(null);

  useEffect(() => { fetchCandidates(); }, [filter]);
  useEffect(() => {
    if (activeTab === "results") fetchResults();
    if (activeTab === "users")   fetchAllUsers();
  }, [activeTab]);

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/get_all_candidates.php?status=${filter}`);
      if (res.data.success) setCandidates(res.data.candidates);
    } catch {}
    finally { setLoading(false); }
  };

  const fetchResults = async () => {
    try {
      const res = await axios.get(`${API}/get_results.php`);
      if (res.data.success) setResults(res.data.results);
    } catch {}
  };

  const fetchAllUsers = async () => {
    try {
      const res = await axios.get(`${API}/get_all_users.php?admin_id=${user.id}`);
      if (res.data.success) setAllUsers(res.data.users);
    } catch {}
  };

  const showMsg = (type, text) => {
    setActionMsg({ type, text });
    setTimeout(() => setActionMsg({ type: "", text: "" }), 3000);
  };

  const updateStatus = async (candidate_id, status) => {
    try {
      const res = await axios.post(`${API}/update_candidate_status.php`, {
        candidate_id, status, admin_id: user.id,
      });
      if (res.data.success) { showMsg("success", res.data.message); fetchCandidates(); setExpandedId(null); }
      else showMsg("error", res.data.message);
    } catch { showMsg("error", "Server error."); }
  };

  const deleteCandidate = async (candidate_id) => {
    if (!window.confirm("Remove this candidate permanently?")) return;
    try {
      const res = await axios.post(`${API}/delete_candidate.php`, { candidate_id, admin_id: user.id });
      if (res.data.success) { showMsg("success", res.data.message); fetchCandidates(); setExpandedId(null); }
      else showMsg("error", res.data.message);
    } catch { showMsg("error", "Server error."); }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm("Delete this user account permanently?")) return;
    try {
      const res = await axios.post(`${API}/delete_user.php`, { user_id: userId, admin_id: user.id });
      if (res.data.success) { showMsg("success", res.data.message); fetchAllUsers(); }
      else showMsg("error", res.data.message);
    } catch { showMsg("error", "Server error."); }
  };

  const handleLogout = () => { logout(); navigate("/login"); };

  const stats = {
    total:    candidates.length,
    pending:  candidates.filter(c => c.status === "pending").length,
    approved: candidates.filter(c => c.status === "approved").length,
    rejected: candidates.filter(c => c.status === "rejected").length,
  };

  // Group results by position
  const resultsByPosition = results.reduce((acc, r) => {
    if (!acc[r.position_title]) acc[r.position_title] = [];
    acc[r.position_title].push(r);
    return acc;
  }, {});

  const TABS = [
    { id: "candidates",  label: "Candidates",     badge: stats.pending > 0 ? `${stats.pending} pending` : null },
    { id: "panel",       label: "Election Panel" },
    { id: "results",     label: "Vote Results" },
    { id: "users",       label: "All Users" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* ── Navbar ── fixed, no sticky/relative conflict */}
      <header
        className="fixed top-0 left-0 right-0 z-50 border-b border-white/10"
        style={{ background: "rgba(15,18,35,0.85)", backdropFilter: "blur(20px)" }}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/40">
              <span className="text-lg">🗳️</span>
            </div>
            <div>
              <h1 className="font-heading text-white font-bold text-lg leading-none">VoteHub</h1>
              <p className="text-amber-400 text-xs">Admin Panel</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
                <Shield size={14} className="text-amber-400" />
              </div>
              <span className="text-white text-sm font-medium">{user?.full_name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 rounded-xl px-3 py-2 text-sm transition-colors"
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* ── Page content ── */}
      <div className="pt-20 relative">
        <div className="max-w-7xl mx-auto px-6 py-10">

          <div className="mb-8">
            <h2 className="font-heading text-3xl text-white mb-1">Admin Dashboard 🛡️</h2>
            <p className="text-slate-400 text-sm">Manage candidates, view results and oversee the election.</p>
          </div>

          {/* Action message */}
          {actionMsg.text && (
            <div className={`flex items-center gap-2 rounded-xl px-4 py-3 mb-6 text-sm border ${
              actionMsg.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                : "bg-red-500/10 border-red-500/30 text-red-400"
            }`}>
              {actionMsg.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              {actionMsg.text}
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Total Applications", value: stats.total,    color: "from-indigo-500 to-indigo-700",    icon: Users },
              { label: "Pending Review",     value: stats.pending,  color: "from-amber-500  to-amber-700",     icon: Clock },
              { label: "Approved",           value: stats.approved, color: "from-emerald-500 to-emerald-700",  icon: CheckCircle2 },
              { label: "Rejected",           value: stats.rejected, color: "from-red-500    to-red-700",       icon: XCircle },
            ].map(({ label, value, color, icon: Icon }) => (
              <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <div className={`inline-flex w-10 h-10 rounded-xl bg-gradient-to-br ${color} items-center justify-center mb-3 shadow-lg`}>
                  <Icon size={18} className="text-white" />
                </div>
                <div className="font-heading text-3xl text-white font-bold">{value}</div>
                <div className="text-slate-400 text-xs mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-6 bg-white/5 border border-white/10 rounded-2xl p-1 overflow-x-auto">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {tab.label}
                {tab.badge && (
                  <span className="bg-amber-500/30 text-amber-300 text-xs px-1.5 py-0.5 rounded-full">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* ── CANDIDATES TAB ── */}
          {activeTab === "candidates" && (
            <div>
              <div className="flex items-center gap-2 mb-5 flex-wrap">
                <Filter size={14} className="text-slate-400" />
                <span className="text-slate-400 text-sm">Filter:</span>
                {["all", "pending", "approved", "rejected"].map(f => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                      filter === f
                        ? "bg-indigo-600 text-white"
                        : "bg-white/5 border border-white/10 text-slate-400 hover:text-white"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-16">
                  <span className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                </div>
              ) : candidates.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-white/10 rounded-2xl">
                  <div className="text-4xl mb-3">📋</div>
                  <p className="text-white font-medium">No applications found</p>
                  <p className="text-slate-400 text-sm mt-1">No candidates with "{filter}" status</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {candidates.map(c => {
                    const style      = STATUS_STYLES[c.status];
                    const isExpanded = expandedId === c.id;
                    return (
                      <div key={c.id} className="bg-white/5 border border-white/10 hover:border-indigo-500/20 rounded-2xl p-5 transition-colors">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 flex-wrap mb-1">
                              <h4 className="text-white font-semibold">{c.full_name}</h4>
                              <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${style.bg} ${style.color}`}>
                                {c.status}
                              </span>
                              <span className="text-xs bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-2.5 py-1 rounded-full">
                                {c.position_title}
                              </span>
                            </div>
                            <p className="text-slate-500 text-xs mb-2">
                              {c.email}
                              {c.student_id  && ` · ${c.student_id}`}
                              {c.department  && ` · ${c.department}`}
                            </p>
                            <p className={`text-slate-400 text-sm leading-relaxed ${isExpanded ? "" : "line-clamp-2"}`}>
                              {c.manifesto}
                            </p>
                            {c.manifesto?.length > 120 && (
                              <button
                                onClick={() => setExpandedId(isExpanded ? null : c.id)}
                                className="text-indigo-400 hover:text-indigo-300 text-xs mt-1 flex items-center gap-1 transition-colors"
                              >
                                <Eye size={12} />
                                {isExpanded ? "Show less" : "Read full manifesto"}
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0 flex-wrap">
                            {c.status !== "approved" && (
                              <button
                                onClick={() => updateStatus(c.id, "approved")}
                                className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 px-3 py-2 rounded-xl text-xs font-medium transition-colors"
                              >
                                <CheckCircle2 size={14} /> Approve
                              </button>
                            )}
                            {c.status !== "rejected" && (
                              <button
                                onClick={() => updateStatus(c.id, "rejected")}
                                className="flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 px-3 py-2 rounded-xl text-xs font-medium transition-colors"
                              >
                                <XCircle size={14} /> Reject
                              </button>
                            )}
                            <button
                              onClick={() => deleteCandidate(c.id)}
                              className="flex items-center gap-1.5 bg-white/5 border border-white/10 text-slate-400 hover:text-red-400 hover:border-red-500/20 px-3 py-2 rounded-xl text-xs font-medium transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── ELECTION PANEL TAB ── */}
          {activeTab === "panel" && (
            <div className="space-y-5">
              <p className="text-slate-400 text-sm">Approved candidates grouped by position.</p>
              {candidates.filter(c => c.status === "approved").length === 0 ? (
                <div className="text-center py-16 border border-dashed border-white/10 rounded-2xl">
                  <div className="text-4xl mb-3">🗳️</div>
                  <p className="text-white font-medium">No approved candidates yet</p>
                  <p className="text-slate-400 text-sm mt-1">Approve candidates from the Candidates tab</p>
                </div>
              ) : (
                (() => {
                  const grouped = candidates
                    .filter(c => c.status === "approved")
                    .reduce((acc, c) => {
                      if (!acc[c.position_title]) acc[c.position_title] = [];
                      acc[c.position_title].push(c);
                      return acc;
                    }, {});
                  return Object.entries(grouped).map(([position, cands], idx) => (
                    <div key={position} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                      <h3 className="font-heading text-white text-lg mb-4 flex items-center gap-2">
                        <span>{POSITION_ICONS[idx] || "🏅"}</span>
                        {position}
                        <span className="text-sm font-normal text-slate-400">
                          ({cands.length} candidate{cands.length !== 1 ? "s" : ""})
                        </span>
                      </h3>
                      <div className="grid md:grid-cols-2 gap-3">
                        {cands.map(c => (
                          <div key={c.id} className="flex items-center gap-3 bg-white/5 border border-emerald-500/10 rounded-xl p-4">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                              <span className="text-emerald-400 font-bold text-sm">
                                {c.full_name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-white text-sm font-medium truncate">{c.full_name}</div>
                              <div className="text-slate-500 text-xs truncate">{c.department || c.email}</div>
                            </div>
                            <button
                              onClick={() => deleteCandidate(c.id)}
                              className="text-slate-600 hover:text-red-400 transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ));
                })()
              )}
            </div>
          )}

          {/* ── RESULTS TAB ── */}
          {activeTab === "results" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-heading text-white text-2xl">Live Vote Results</h3>
                  <p className="text-slate-400 text-sm mt-1">Real-time vote counts for each position.</p>
                </div>
                <button
                  onClick={fetchResults}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
                >
                  <BarChart3 size={14} /> Refresh
                </button>
              </div>

              {Object.keys(resultsByPosition).length === 0 ? (
                <div className="text-center py-16 border border-dashed border-white/10 rounded-2xl">
                  <div className="text-4xl mb-3">📊</div>
                  <p className="text-white font-medium">No votes cast yet</p>
                  <p className="text-slate-400 text-sm mt-1">Results will appear here once students start voting</p>
                </div>
              ) : (
                Object.entries(resultsByPosition).map(([position, cands], idx) => {
                  const maxVotes = Math.max(...cands.map(c => c.vote_count), 1);
                  const winner   = cands[0]; // sorted by vote_count DESC from backend
                  return (
                    <div key={position} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                      <div className="flex items-center gap-3 mb-5">
                        <span className="text-2xl">{POSITION_ICONS[idx] || "🏅"}</span>
                        <div>
                          <h4 className="font-heading text-white text-xl">{position}</h4>
                          <p className="text-slate-400 text-xs">
                            {cands.reduce((s, c) => s + parseInt(c.vote_count), 0)} total votes
                          </p>
                        </div>
                        {winner.vote_count > 0 && (
                          <div className="ml-auto flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-1.5">
                            <Trophy size={14} className="text-amber-400" />
                            <span className="text-amber-300 text-xs font-medium">Leading: {winner.full_name}</span>
                          </div>
                        )}
                      </div>
                      <div className="space-y-3">
                        {cands.map((c, i) => {
                          const pct = maxVotes > 0 ? Math.round((c.vote_count / maxVotes) * 100) : 0;
                          const totalVotes = cands.reduce((s, x) => s + parseInt(x.vote_count), 0);
                          const actualPct  = totalVotes > 0 ? Math.round((c.vote_count / totalVotes) * 100) : 0;
                          return (
                            <div key={c.id}>
                              <div className="flex items-center justify-between mb-1.5">
                                <div className="flex items-center gap-2">
                                  {i === 0 && c.vote_count > 0 && <Trophy size={14} className="text-amber-400" />}
                                  <span className="text-white text-sm font-medium">{c.full_name}</span>
                                  <span className="text-slate-500 text-xs">{c.department || ""}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-slate-400 text-xs">{actualPct}%</span>
                                  <span className="text-white text-sm font-bold">{c.vote_count} votes</span>
                                </div>
                              </div>
                              <div className="h-2.5 bg-white/5 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-700 ${
                                    i === 0 && c.vote_count > 0
                                      ? "bg-gradient-to-r from-amber-500 to-amber-400"
                                      : "bg-gradient-to-r from-indigo-600 to-indigo-400"
                                  }`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* ── ALL USERS TAB ── */}
          {activeTab === "users" && (
            <div className="space-y-4">
              <h3 className="font-heading text-white text-2xl mb-4">All Users</h3>
              {allUsers.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-white/10 rounded-2xl">
                  <div className="text-4xl mb-3">👥</div>
                  <p className="text-white font-medium">No users found</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {allUsers.map(u => (
                    <div key={u.id} className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl px-5 py-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        u.role === "admin"
                          ? "bg-amber-500/20 border border-amber-500/30"
                          : "bg-indigo-500/20 border border-indigo-500/30"
                      }`}>
                        <span className={`font-bold text-sm ${u.role === "admin" ? "text-amber-400" : "text-indigo-400"}`}>
                          {u.full_name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-white text-sm font-medium truncate">{u.full_name}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                            u.role === "admin"
                              ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                              : "bg-indigo-500/10 border-indigo-500/20 text-indigo-400"
                          }`}>
                            {u.role}
                          </span>
                        </div>
                        <p className="text-slate-500 text-xs truncate">
                          {u.email}
                          {u.student_id && ` · ${u.student_id}`}
                          {u.department  && ` · ${u.department}`}
                        </p>
                      </div>
                      <span className="text-slate-600 text-xs hidden md:block">
                        {new Date(u.created_at).toLocaleDateString("en-IN")}
                      </span>
                      {u.id !== user.id && (
                        <button
                          onClick={() => deleteUser(u.id)}
                          className="text-slate-600 hover:text-red-400 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}