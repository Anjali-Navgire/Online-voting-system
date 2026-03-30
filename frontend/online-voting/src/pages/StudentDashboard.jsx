import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { GraduationCap, Vote, Trophy, UserCheck, LogOut, Bell } from "lucide-react";

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate("/login"); };

  const positions = ["President", "Vice President", "Secretary", "Sports Head", "Cultural Head", "Treasurer"];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.04)_1px,transparent_1px)] bg-[size:64px_64px]" />

      {/* Navbar */}
      <nav className="relative border-b border-white/10 bg-white/5 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
              <span className="text-lg">🗳️</span>
            </div>
            <div>
              <h1 className="font-heading text-white font-bold text-lg leading-none">VoteHub</h1>
              <p className="text-indigo-400 text-xs">Student Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition">
              <Bell size={16} />
            </button>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
                <GraduationCap size={14} className="text-indigo-400" />
              </div>
              <span className="text-white text-sm font-medium">{user?.full_name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 rounded-xl px-3 py-2 text-sm transition"
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="relative max-w-7xl mx-auto px-6 py-10">
        {/* Welcome */}
        <div className="mb-10">
          <h2 className="font-heading text-3xl text-white mb-1">Hey, {user?.full_name}! 🎓</h2>
          <p className="text-slate-400">
            {user?.student_id && <span className="text-indigo-400 font-medium">{user.student_id} · </span>}
            {user?.department || "Student"} — Cast your vote or register as a candidate.
          </p>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
          {[
            { label: "Cast Vote", icon: Vote, color: "indigo", desc: "Vote for your candidates" },
            { label: "Register as Candidate", icon: UserCheck, color: "emerald", desc: "Stand for a position" },
            { label: "View Results", icon: Trophy, color: "amber", desc: "See live standings" },
          ].map(({ label, icon: Icon, color, desc }) => (
            <div key={label} className={`bg-white/5 border border-white/10 hover:border-${color}-500/40 rounded-2xl p-5 cursor-pointer transition group`}>
              <div className={`inline-flex w-11 h-11 rounded-xl bg-${color}-500/20 border border-${color}-500/30 items-center justify-center mb-3`}>
                <Icon size={20} className={`text-${color}-400`} />
              </div>
              <div className="text-white font-semibold text-sm">{label}</div>
              <div className="text-slate-500 text-xs mt-1">{desc}</div>
            </div>
          ))}
        </div>

        {/* Positions */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h3 className="font-heading text-white text-xl mb-4">Election Positions</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {positions.map((pos, i) => (
              <div key={pos} className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-3">
                <span className="text-xl">{["🏛️","🤝","📋","⚽","🎭","💰"][i]}</span>
                <span className="text-slate-300 text-sm font-medium">{pos}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}