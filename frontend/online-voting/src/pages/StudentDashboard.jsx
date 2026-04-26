import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  GraduationCap, Vote, Trophy, UserCheck,
  LogOut, Plus, CheckCircle2, AlertCircle,
  Clock, XCircle, ChevronDown, Star
} from "lucide-react";

console.log("API URL:", import.meta.env.VITE_API_URL);

const API = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const STATUS_STYLES = {
  pending:  { color: "text-amber-400",   bg: "bg-amber-500/10  border-amber-500/20",   icon: Clock,        label: "Pending Approval" },
  approved: { color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", icon: CheckCircle2, label: "Approved" },
  rejected: { color: "text-red-400",     bg: "bg-red-500/10    border-red-500/20",      icon: XCircle,      label: "Rejected" },
};

const POSITION_ICONS = ["🏛️","🤝","📋","💰","⚽","🎭"];

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [positions, setPositions]       = useState([]);
  const [candidatures, setCandidatures] = useState([]);
  const [approvedCandidates, setApprovedCandidates] = useState([]);
  const [myVotes, setMyVotes]           = useState([]);
  const [form, setForm]                 = useState({ position_id: "", manifesto: "" });
  const [loading, setLoading]           = useState(false);
  const [voteLoading, setVoteLoading]   = useState(null);
  const [msg, setMsg]                   = useState({ type: "", text: "" });
  const [voteMsg, setVoteMsg]           = useState({ type: "", text: "" });
  const [activeTab, setActiveTab]       = useState("overview");

  useEffect(() => {
    fetchPositions();
    fetchMyCandidatures();
    fetchApprovedCandidates();
    fetchMyVotes();
  }, []);

const fetchPositions = async () => {
  try {
    const res = await axios.get(`${API}/get_positions.php`);
    console.log("Positions response:", res.data);
    if (res.data.success) setPositions(res.data.positions);
  } catch (err) {
    console.error("Positions error:", err);
  }
};

  const fetchMyCandidatures = async () => {
    try {
      const res = await axios.get(`${API}/get_my_candidatures.php?user_id=${user.id}`);
      if (res.data.success) setCandidatures(res.data.candidatures);
    } catch {}
  };

  const fetchApprovedCandidates = async () => {
    try {
      const res = await axios.get(`${API}/get_candidates_for_voting.php`);
      if (res.data.success) setApprovedCandidates(res.data.candidates);
    } catch {}
  };

  const fetchMyVotes = async () => {
    try {
      const res = await axios.get(`${API}/get_my_votes.php?voter_id=${user.id}`);
      if (res.data.success) setMyVotes(res.data.votes);
    } catch {}
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    setLoading(true);
    try {
      const res = await axios.post(`${API}/register_candidate.php`, {
        user_id:     user.id,
        position_id: form.position_id,
        manifesto:   form.manifesto,
      });
      if (res.data.success) {
        setMsg({ type: "success", text: res.data.message });
        setForm({ position_id: "", manifesto: "" });
        fetchMyCandidatures();
        setTimeout(() => setMsg({ type: "", text: "" }), 3000);
      } else {
        setMsg({ type: "error", text: res.data.message });
      }
    } catch {
      setMsg({ type: "error", text: "Server error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (candidate_id, position_id) => {
    setVoteMsg({ type: "", text: "" });
    setVoteLoading(candidate_id);
    try {
      const res = await axios.post(`${API}/cast_vote.php`, {
        voter_id: user.id,
        candidate_id,
        position_id,
      });
      if (res.data.success) {
        setVoteMsg({ type: "success", text: res.data.message });
        fetchMyVotes();
        fetchApprovedCandidates();
      } else {
        setVoteMsg({ type: "error", text: res.data.message });
      }
    } catch {
      setVoteMsg({ type: "error", text: "Server error. Please try again." });
    } finally {
      setVoteLoading(null);
      setTimeout(() => setVoteMsg({ type: "", text: "" }), 3000);
    }
  };

  const handleLogout = () => { logout(); navigate("/login"); };

  const availablePositions = positions.filter(
    p => !candidatures.find(c => c.position_title === p.title)
  );

  // Group approved candidates by position
  const candidatesByPosition = approvedCandidates.reduce((acc, c) => {
    if (!acc[c.position_id]) acc[c.position_id] = { title: c.position_title, candidates: [] };
    acc[c.position_id].candidates.push(c);
    return acc;
  }, {});

  const votedPositionIds = myVotes.map(v => v.position_id);
  const totalVoteable    = Object.keys(candidatesByPosition).length;
  const totalVoted       = myVotes.length;

  const TABS = [
    { id: "overview",    label: "Overview" },
    { id: "vote",        label: "Vote",         badge: totalVoteable > 0 ? `${totalVoted}/${totalVoteable}` : null },
    { id: "register",    label: "Stand for Election" },
    { id: "applications",label: "My Applications", badge: candidatures.length || null },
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

      {/* ── Navbar ── fixed so no sticky/relative conflict */}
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
              <p className="text-indigo-400 text-xs">Student Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
                <GraduationCap size={14} className="text-indigo-400" />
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

      {/* ── Page content pushed below fixed header ── */}
      <div className="pt-20 relative">
        <div className="max-w-7xl mx-auto px-6 py-10">

          {/* Welcome */}
          <div className="mb-8">
            <h2 className="font-heading text-3xl text-white mb-1">Hey, {user?.full_name}! 🎓</h2>
            <p className="text-slate-400 text-sm">
              {user?.student_id && <span className="text-indigo-400 font-medium">{user.student_id} · </span>}
              {user?.department || "Student"}
            </p>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-8 bg-white/5 border border-white/10 rounded-2xl p-1 overflow-x-auto">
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
                  <span className="bg-indigo-500/30 text-indigo-300 text-xs px-1.5 py-0.5 rounded-full">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* ── OVERVIEW TAB ── */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Total Positions",   value: positions.length,                                          emoji: "🏆" },
                  { label: "My Applications",   value: candidatures.length,                                       emoji: "📋" },
                  { label: "Votes Cast",         value: totalVoted,                                                emoji: "🗳️" },
                  { label: "Positions Left",     value: totalVoteable - totalVoted,                                emoji: "⏳" },
                ].map(({ label, value, emoji }) => (
                  <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-5">
                    <div className="text-2xl mb-2">{emoji}</div>
                    <div className="font-heading text-3xl text-white font-bold">{value}</div>
                    <div className="text-slate-400 text-xs mt-0.5">{label}</div>
                  </div>
                ))}
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-heading text-white text-xl">All Positions</h3>
                  <button
                    onClick={() => setActiveTab("vote")}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
                  >
                    <Vote size={14} /> Go Vote
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {positions.map((pos, i) => {
                    const myCand  = candidatures.find(c => c.position_title === pos.title);
                    const voted   = myVotes.find(v => String(v.position_id) === String(pos.id));
                    return (
                      <div key={pos.id} className="flex items-start gap-3 bg-white/5 border border-white/10 hover:border-indigo-500/30 rounded-xl p-4 transition-colors">
                        <span className="text-2xl">{POSITION_ICONS[i] || "🏅"}</span>
                        <div className="flex-1 min-w-0">
                          <div className="text-white font-medium text-sm">{pos.title}</div>
                          <div className="text-slate-500 text-xs mt-0.5 line-clamp-1">{pos.description}</div>
                          <div className="flex gap-2 mt-2 flex-wrap">
                            {myCand && (
                              <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_STYLES[myCand.status].bg} ${STATUS_STYLES[myCand.status].color}`}>
                                Applied · {myCand.status}
                              </span>
                            )}
                            {voted && (
                              <span className="text-xs px-2 py-0.5 rounded-full border bg-emerald-500/10 border-emerald-500/20 text-emerald-400">
                                ✓ Voted
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── VOTE TAB ── */}
          {activeTab === "vote" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-heading text-white text-2xl">Cast Your Vote</h3>
                  <p className="text-slate-400 text-sm mt-1">You can vote for one candidate per position.</p>
                </div>
                <div className="text-right">
                  <div className="font-heading text-2xl text-white">{totalVoted}/{totalVoteable}</div>
                  <div className="text-slate-400 text-xs">positions voted</div>
                </div>
              </div>

              {voteMsg.text && (
                <div className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm border ${
                  voteMsg.type === "success"
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    : "bg-red-500/10 border-red-500/30 text-red-400"
                }`}>
                  {voteMsg.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                  {voteMsg.text}
                </div>
              )}

              {Object.keys(candidatesByPosition).length === 0 ? (
                <div className="text-center py-16 border border-dashed border-white/10 rounded-2xl">
                  <div className="text-4xl mb-3">🗳️</div>
                  <p className="text-white font-medium">No candidates approved yet</p>
                  <p className="text-slate-400 text-sm mt-1">Check back once admin approves candidates</p>
                </div>
              ) : (
                Object.entries(candidatesByPosition).map(([posId, group]) => {
                  const hasVoted    = votedPositionIds.includes(parseInt(posId));
                  const myVoteHere  = myVotes.find(v => String(v.position_id) === String(posId));
                  return (
                    <div key={posId} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                      <div className="flex items-center gap-3 mb-5">
                        <h4 className="font-heading text-white text-xl">{group.title}</h4>
                        {hasVoted && (
                          <span className="flex items-center gap-1 text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full font-medium">
                            <CheckCircle2 size={12} /> Voted
                          </span>
                        )}
                      </div>
                      <div className="grid md:grid-cols-2 gap-3">
                        {group.candidates.map(c => {
                          const isMyVote  = myVoteHere?.candidate_id === c.id;
                          const isLoading = voteLoading === c.id;
                          return (
                            <div
                              key={c.id}
                              className={`relative border rounded-2xl p-5 transition-all ${
                                isMyVote
                                  ? "bg-indigo-600/20 border-indigo-500/50"
                                  : "bg-white/5 border-white/10 hover:border-indigo-500/30"
                              }`}
                            >
                              {isMyVote && (
                                <div className="absolute top-3 right-3">
                                  <Star size={16} className="text-indigo-400 fill-indigo-400" />
                                </div>
                              )}
                              <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center shrink-0">
                                  <span className="text-indigo-300 font-bold text-sm">
                                    {c.full_name.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                                <div>
                                  <div className="text-white font-semibold text-sm">{c.full_name}</div>
                                  <div className="text-slate-500 text-xs">{c.department || c.student_id || ""}</div>
                                </div>
                              </div>
                              <p className="text-slate-400 text-xs leading-relaxed mb-4 line-clamp-3">{c.manifesto}</p>
                              {!hasVoted ? (
                                <button
                                  onClick={() => handleVote(c.id, posId)}
                                  disabled={isLoading}
                                  className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-medium rounded-xl py-2.5 text-sm transition-colors flex items-center justify-center gap-2"
                                >
                                  {isLoading
                                    ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    : <><Vote size={14} /> Vote</>
                                  }
                                </button>
                              ) : isMyVote ? (
                                <div className="w-full bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 font-medium rounded-xl py-2.5 text-sm text-center">
                                  ✓ Your Vote
                                </div>
                              ) : (
                                <div className="w-full bg-white/5 border border-white/10 text-slate-500 font-medium rounded-xl py-2.5 text-sm text-center">
                                  Not selected
                                </div>
                              )}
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

          {/* ── REGISTER TAB ── */}
          {activeTab === "register" && (
            <div className="max-w-2xl">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
                <h3 className="font-heading text-white text-2xl mb-2">Stand for Election</h3>
                <p className="text-slate-400 text-sm mb-6">Choose a position and write your manifesto. Admin will review your application.</p>

                {msg.text && (
                  <div className={`flex items-center gap-2 rounded-xl px-4 py-3 mb-5 text-sm border ${
                    msg.type === "success"
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                      : "bg-red-500/10 border-red-500/30 text-red-400"
                  }`}>
                    {msg.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    {msg.text}
                  </div>
                )}

                {availablePositions.length === 0 ? (
                  <div className="text-center py-12 border border-dashed border-white/10 rounded-xl">
                    <div className="text-4xl mb-3">🎉</div>
                    <p className="text-white font-medium">You have applied for all positions!</p>
                    <p className="text-slate-400 text-sm mt-1">Check My Applications for status updates.</p>
                  </div>
                ) : (
                  <form onSubmit={handleRegister} className="space-y-5">
                    <div>
                      <label className="text-slate-300 text-sm font-medium mb-1.5 block">Select Position</label>
                      <div className="relative">
                        <select
                          required
                          value={form.position_id}
                          onChange={e => setForm({ ...form, position_id: e.target.value })}
                          className="w-full bg-slate-800 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors appearance-none cursor-pointer"
                        >
                          <option value="">-- Choose a position --</option>
                          {availablePositions.map(pos => (
                            <option key={pos.id} value={pos.id}>{pos.title}</option>
                          ))}
                        </select>
                        <ChevronDown size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label className="text-slate-300 text-sm font-medium mb-1.5 block">
                        Your Manifesto
                        <span className="text-slate-500 font-normal ml-2">— Why should students vote for you?</span>
                      </label>
                      <textarea
                        required
                        minLength={20}
                        rows={6}
                        placeholder="Write your election manifesto here..."
                        value={form.manifesto}
                        onChange={e => setForm({ ...form, manifesto: e.target.value })}
                        className="w-full bg-slate-800 border border-white/10 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors resize-none"
                      />
                      <p className="text-slate-500 text-xs mt-1">{form.manifesto.length} characters (min 20)</p>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-semibold rounded-xl py-3 text-sm transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30"
                    >
                      {loading
                        ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        : <><UserCheck size={16} /> Submit Application</>
                      }
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* ── MY APPLICATIONS TAB ── */}
          {activeTab === "applications" && (
            <div className="space-y-4">
              <h3 className="font-heading text-white text-2xl mb-4">My Applications</h3>
              {candidatures.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-white/10 rounded-2xl">
                  <div className="text-4xl mb-3">📋</div>
                  <p className="text-white font-medium">No applications yet</p>
                  <p className="text-slate-400 text-sm mt-1">Go to Stand for Election tab to apply</p>
                  <button
                    onClick={() => setActiveTab("register")}
                    className="mt-4 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-6 py-2 rounded-xl transition-colors"
                  >
                    Apply Now
                  </button>
                </div>
              ) : (
                candidatures.map(c => {
                  const style = STATUS_STYLES[c.status];
                  const Icon  = style.icon;
                  return (
                    <div key={c.id} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                      <div className="flex items-start gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2 flex-wrap">
                            <h4 className="text-white font-semibold">{c.position_title}</h4>
                            <span className={`inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full border font-medium ${style.bg} ${style.color}`}>
                              <Icon size={12} /> {style.label}
                            </span>
                          </div>
                          <p className="text-slate-400 text-sm leading-relaxed">{c.manifesto}</p>
                          <p className="text-slate-600 text-xs mt-3">
                            Applied on {new Date(c.registered_at).toLocaleDateString("en-IN", {
                              day: "numeric", month: "long", year: "numeric"
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}