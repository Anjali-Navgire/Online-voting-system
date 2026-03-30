import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Shield, Users, BarChart3, Settings, LogOut, Bell } from "lucide-react";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate("/login"); };

  const stats = [
    { label: "Total Voters", value: "284", icon: Users, color: "from-indigo-500 to-indigo-700" },
    { label: "Votes Cast", value: "137", icon: BarChart3, color: "from-emerald-500 to-emerald-700" },
    { label: "Positions", value: "6", icon: Settings, color: "from-amber-500 to-amber-700" },
    { label: "Candidates", value: "24", icon: Shield, color: "from-purple-500 to-purple-700" },
  ];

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
              <p className="text-indigo-400 text-xs">Admin Panel</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition">
              <Bell size={16} />
            </button>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
                <Shield size={14} className="text-amber-400" />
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
          <h2 className="font-heading text-3xl text-white mb-1">
            Welcome, {user?.full_name}! 👋
          </h2>
          <p className="text-slate-400">Manage the college election from your dashboard.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:border-indigo-500/30 transition">
              <div className={`inline-flex w-10 h-10 rounded-xl bg-gradient-to-br ${color} items-center justify-center mb-3 shadow-lg`}>
                <Icon size={18} className="text-white" />
              </div>
              <div className="font-heading text-3xl text-white font-bold">{value}</div>
              <div className="text-slate-400 text-sm mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* Placeholder sections */}
        <div className="grid lg:grid-cols-2 gap-6">
          {["Election Results", "Manage Candidates"].map(title => (
            <div key={title} className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="font-heading text-white text-xl mb-3">{title}</h3>
              <div className="h-32 flex items-center justify-center border border-dashed border-white/10 rounded-xl">
                <p className="text-slate-500 text-sm">Coming in next phase 🚧</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}