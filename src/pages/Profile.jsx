import { apiFetch } from "../utils/api";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User as UserIcon, Mail, Calendar, ArrowLeft, Check, Camera, LogOut } from "lucide-react";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const nav = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await apiFetch("http://localhost:5000/api/profile", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setEditName(data.name || "");
      }
    } catch (e) {
      console.error("Failed to fetch profile");
    }
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await apiFetch("http://localhost:5000/api/profile", {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify({ name: editName })
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setIsEditing(false);
      }
    } catch (e) {
      console.error("Failed to update profile");
    }
  };

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f0f8e3] to-[#e4f1cd] flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-24 h-24 bg-white/50 rounded-full"></div>
          <div className="w-32 h-4 bg-white/50 rounded"></div>
        </div>
      </div>
    );
  }

  const joinDate = new Date(profile.createdAt).toLocaleDateString("en-US", {
    month: "long", year: "numeric", day: "numeric"
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f0f8e3] to-[#e4f1cd] font-sans pb-20 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-white/60 to-transparent pointer-events-none z-0"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#BED773]/20 rounded-full blur-[100px] pointer-events-none z-0"></div>

      <div className="relative z-10 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-12 text-slate-800">
        <button 
          onClick={() => nav("/dashboard")}
          className="flex items-center gap-2 mb-8 text-slate-500 hover:text-slate-800 transition-colors font-bold"
        >
          <ArrowLeft size={20} /> Back to Dashboard
        </button>

        <h1 className="text-4xl font-extrabold tracking-tight mb-8">Profile Settings</h1>

        <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-[32px] p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          <div className="flex flex-col md:flex-row gap-10 items-start">
            
            <div className="flex flex-col items-center shrink-0">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[#c5df8b] to-[#a4cc49] flex items-center justify-center shadow-lg border-4 border-white/80 relative">
                <span className="text-5xl font-bold text-white">
                  {profile.name ? profile.name.charAt(0).toUpperCase() : profile.email.charAt(0).toUpperCase()}
                </span>
                <button className="absolute bottom-0 right-0 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 hover:bg-slate-50 transition-colors">
                  <Camera size={18} className="text-slate-500" />
                </button>
              </div>
            </div>

            <div className="flex-1 w-full space-y-6">
              
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2 block mb-2">Display Name</label>
                {isEditing ? (
                  <div className="flex items-center gap-3">
                    <input 
                      type="text" 
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 bg-white border border-white/80 rounded-2xl px-5 py-3 outline-none focus:border-[#c5df8b] shadow-sm font-semibold text-slate-800"
                    />
                    <button 
                      onClick={handleSave}
                      className="bg-[#c5df8b] hover:bg-[#b4d455] text-white p-3 rounded-2xl shadow-sm transition-colors"
                    >
                      <Check size={24} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between bg-white/60 rounded-2xl px-5 py-3.5 border border-white/50">
                    <span className="font-semibold text-lg">{profile.name || "Add a display name"}</span>
                    <button 
                      onClick={() => setIsEditing(true)}
                      className="text-sm font-bold text-[#8fa747] hover:text-[#768a3a]"
                    >
                      Edit
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2 block mb-2">Email Address</label>
                <div className="flex items-center gap-3 bg-white/40 rounded-2xl px-5 py-3.5 border border-white/50 opacity-80 cursor-not-allowed">
                  <Mail size={18} className="text-slate-400" />
                  <span className="font-semibold text-slate-600">{profile.email}</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2 block mb-2">Account Created</label>
                <div className="flex items-center gap-3 px-5 py-2">
                  <Calendar size={18} className="text-slate-400" />
                  <span className="font-medium text-slate-500">{joinDate}</span>
                </div>
              </div>

            </div>
          </div>
        </div>

        <div className="mt-8 bg-white/40 backdrop-blur-xl border border-white/60 rounded-[32px] p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2 mb-4">Account</h2>
          <button
            onClick={() => {
              localStorage.removeItem("token");
              nav("/");
            }}
            className="w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-red-50/80 border border-red-100/60 text-red-500 font-semibold hover:bg-red-100/80 transition-colors cursor-pointer"
          >
            <LogOut size={18} />
            Log Out
          </button>
        </div>

      </div>
    </div>
  );
}
