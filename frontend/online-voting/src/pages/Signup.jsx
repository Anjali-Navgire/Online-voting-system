import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { UserPlus, Mail, Lock, User, Hash, BookOpen, AlertCircle, CheckCircle2, Shield, GraduationCap } from "lucide-react";

export default function Signup() {
  const [role, setRole] = useState("student");
  const [form, setForm] = useState({
    full_name: "", email: "", password: "", confirm_password: "",
    student_id: "", department: ""
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (form.password !== form.confirm_password) {
      setError("Passwords do not match."); return;
    }
    setLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:8000/api/signup.php",
        { ...form, role },
        { withCredentials: true }
      );
      if (res.data.success) {
        setSuccess("Account created! Redirecting to login...");
        setTimeout(() => navigate("/login"), 1800);
      } else {
        setError(res.data.message);
      }
    } catch {
      setError("Server error. Is XAMPP running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.05)_1px,transparent_1px)] bg-[size:64px_64px]" />

      <div className="relative w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 mb-4 shadow-lg shadow-indigo-500/40">
            <span className="text-2xl">🗳️</span>
          </div>
          <h1 className="font-heading text-4xl text-white mb-1">VoteHub</h1>
          <p className="text-indigo-300 text-sm">College Election Portal</p>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          <h2 className="font-heading text-2xl text-white mb-1">Create Account</h2>
          <p className="text-slate-400 text-sm mb-6">Join the election portal</p>

          {/* Role Toggle */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => setRole("student")}
              className={`flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-medium transition-all border ${
                role === "student"
                  ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/30"
                  : "bg-white/5 border-white/10 text-slate-400 hover:border-indigo-500/50 hover:text-white"
              }`}
            >
              <GraduationCap size={16} /> Student / Voter
            </button>
            <button
              type="button"
              onClick={() => setRole("admin")}
              className={`flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-medium transition-all border ${
                role === "admin"
                  ? "bg-amber-500 border-amber-400 text-white shadow-lg shadow-amber-500/30"
                  : "bg-white/5 border-white/10 text-slate-400 hover:border-amber-500/50 hover:text-white"
              }`}
            >
              <Shield size={16} /> Admin / Teacher
            </button>
          </div>

          {(error || success) && (
            <div className={`flex items-center gap-2 rounded-xl px-4 py-3 mb-5 text-sm border ${
              error ? "bg-red-500/10 border-red-500/30 text-red-400" : "bg-green-500/10 border-green-500/30 text-green-400"
            }`}>
              {error ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
              {error || success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="col-span-2">
                <label className="text-slate-300 text-sm font-medium mb-1.5 block">Full Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text" required
                    placeholder="John Doe"
                    value={form.full_name}
                    onChange={e => setForm({...form, full_name: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="col-span-2">
                <label className="text-slate-300 text-sm font-medium mb-1.5 block">Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email" required
                    placeholder="you@college.edu"
                    value={form.email}
                    onChange={e => setForm({...form, email: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                  />
                </div>
              </div>

              {/* Student ID (student only) */}
              {role === "student" && (
                <div>
                  <label className="text-slate-300 text-sm font-medium mb-1.5 block">Student ID</label>
                  <div className="relative">
                    <Hash size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="S2024001"
                      value={form.student_id}
                      onChange={e => setForm({...form, student_id: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                    />
                  </div>
                </div>
              )}

              {/* Department */}
              <div className={role === "student" ? "" : "col-span-2"}>
                <label className="text-slate-300 text-sm font-medium mb-1.5 block">Department</label>
                <div className="relative">
                  <BookOpen size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Computer Science"
                    value={form.department}
                    onChange={e => setForm({...form, department: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="text-slate-300 text-sm font-medium mb-1.5 block">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password" required minLength={6}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={e => setForm({...form, password: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="text-slate-300 text-sm font-medium mb-1.5 block">Confirm Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password" required
                    placeholder="••••••••"
                    value={form.confirm_password}
                    onChange={e => setForm({...form, confirm_password: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-xl py-3 text-sm transition-all flex items-center justify-center gap-2 mt-2 ${
                role === "admin"
                  ? "bg-amber-500 hover:bg-amber-400 shadow-lg shadow-amber-500/30"
                  : "bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30"
              }`}
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <><UserPlus size={16} /> Create {role === "admin" ? "Admin" : "Student"} Account</>
              )}
            </button>
          </form>

          <p className="text-center text-slate-400 text-sm mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}