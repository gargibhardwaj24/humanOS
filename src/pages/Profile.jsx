import { apiFetch } from "../utils/api";
import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { User as UserIcon, Mail, Calendar, ArrowLeft, Check, Camera, LogOut, ZoomIn, ZoomOut, X } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export default function Profile() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [cropImage, setCropImage] = useState(null);
  const [cropOffset, setCropOffset] = useState({ x: 0, y: 0 });
  const [cropZoom, setCropZoom] = useState(1);
  const [cropBaseScale, setCropBaseScale] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const cropCanvasRef = useRef(null);
  const cropImgRef = useRef(null);
  const fileInputRef = useRef(null);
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

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setCropImage(ev.target.result);
      setCropOffset({ x: 0, y: 0 });
      setCropZoom(1);
      setCropBaseScale(1);
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCropConfirm = async () => {
    if (!cropImgRef.current) return;
    setAvatarUploading(true);
    try {
      const canvas = document.createElement('canvas');
      const size = 256;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');

      const img = cropImgRef.current;
      const viewSize = 280;
      const canvasScale = size / viewSize;
      
      const renderedW = img.naturalWidth * (cropBaseScale * cropZoom);
      const renderedH = img.naturalHeight * (cropBaseScale * cropZoom);
      const viewerX = (viewSize / 2) - (renderedW / 2) + cropOffset.x;
      const viewerY = (viewSize / 2) - (renderedH / 2) + cropOffset.y;
      
      const drawX = viewerX * canvasScale;
      const drawY = viewerY * canvasScale;
      const drawW = renderedW * canvasScale;
      const drawH = renderedH * canvasScale;

      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(img, drawX, drawY, drawW, drawH);

      const base64 = canvas.toDataURL('image/webp', 0.85);
      const token = localStorage.getItem("token");
      const res = await apiFetch("http://localhost:5000/api/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ avatar: base64 })
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
      }
    } catch (err) {
      console.error("Failed to upload avatar:", err);
    }
    setAvatarUploading(false);
    setCropImage(null);
  };

  const handleCropMouseDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    setDragStart({ x: clientX - cropOffset.x, y: clientY - cropOffset.y });
  };

  const handleCropMouseMove = useCallback((e) => {
    if (!isDragging) return;
    e.preventDefault();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    setCropOffset({ x: clientX - dragStart.x, y: clientY - dragStart.y });
  }, [isDragging, dragStart]);

  const handleCropMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleCropWheel = (e) => {
    e.preventDefault();
    setCropZoom(prev => Math.max(0.5, Math.min(4, prev - e.deltaY * 0.001)));
  };

  const handleImageLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.target;
    // Calculate the scale required to exactly cover the 280x280 view
    const scale = Math.max(280 / naturalWidth, 280 / naturalHeight);
    setCropBaseScale(scale);
  };

  const getInitials = () => {
    if (profile.name) {
      const parts = profile.name.trim().split(/\s+/);
      if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
      return parts[0][0].toUpperCase();
    }
    return profile.email.charAt(0).toUpperCase();
  };

  if (!profile) {
    return (
      <div className="min-h-screen font-sans pb-20 relative overflow-hidden transition-colors duration-500 flex items-center justify-center" style={{ background: 'var(--bg-page)' }}>
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-24 h-24 rounded-full" style={{ background: 'var(--bg-card)' }}></div>
          <div className="w-32 h-4 rounded" style={{ background: 'var(--bg-card)' }}></div>
        </div>
      </div>
    );
  }

  const joinDate = new Date(profile.createdAt).toLocaleDateString("en-US", {
    month: "long", year: "numeric", day: "numeric"
  });

  return (
    <div className="min-h-screen font-sans pb-20 relative overflow-hidden transition-colors duration-500" style={{ background: 'var(--bg-page)' }}>
      <div className="absolute top-0 left-0 w-full h-96 pointer-events-none z-0" style={{ background: isDark ? 'linear-gradient(to bottom, rgba(10,18,5,0.5), transparent)' : 'linear-gradient(to bottom, rgba(255,255,255,0.6), transparent)' }}></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full blur-[100px] pointer-events-none z-0" style={{ background: 'var(--glow-1)' }}></div>

      <div className="relative z-10 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-12">
        <button 
          onClick={() => nav("/dashboard")}
          className="flex items-center gap-2 mb-8 transition-colors font-bold"
          style={{ color: 'var(--text-secondary)' }}
        >
          <ArrowLeft size={20} /> Back to Dashboard
        </button>

        <h1 className="text-4xl font-extrabold tracking-tight mb-8" style={{ color: 'var(--text-heading)' }}>Profile Settings</h1>

        <div className="backdrop-blur-xl rounded-[32px] p-8" style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', boxShadow: 'var(--shadow-sm)' }}>
          <div className="flex flex-col md:flex-row gap-10 items-start">
            
            <div className="flex flex-col items-center shrink-0">
              <div className="w-32 h-32 rounded-full flex items-center justify-center shadow-lg relative overflow-hidden" style={{ background: 'var(--accent)', border: '4px solid var(--border-card)' }}>
                {profile.avatar ? (
                  <img 
                    src={profile.avatar} 
                    alt="Profile" 
                    className="w-full h-full object-cover rounded-full"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="text-5xl font-bold text-white">
                    {getInitials()}
                  </span>
                )}
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={fileInputRef}
                  onChange={handleAvatarUpload}
                  className="hidden"
                  id="avatar-upload"
                />
                <label 
                  htmlFor="avatar-upload"
                  className={`absolute bottom-0 right-0 left-0 h-10 bg-black/40 flex items-center justify-center cursor-pointer opacity-0 hover:opacity-100 transition-opacity ${avatarUploading ? 'opacity-100' : ''}`}
                  style={{ borderBottomLeftRadius: '9999px', borderBottomRightRadius: '9999px' }}
                >
                  {avatarUploading ? (
                    <div className="w-5 h-5 border-2 border-white/80 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Camera size={18} className="text-white" />
                  )}
                </label>
              </div>
              <p className="text-[10px] mt-2 font-medium" style={{ color: 'var(--text-muted)' }}>Click to change</p>
            </div>

            <div className="flex-1 w-full space-y-6">
              
              <div>
                <label className="text-xs font-bold uppercase tracking-widest pl-2 block mb-2" style={{ color: 'var(--text-muted)' }}>Display Name</label>
                {isEditing ? (
                  <div className="flex items-center gap-3">
                    <input 
                      type="text" 
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 rounded-2xl px-5 py-3 outline-none shadow-sm font-semibold transition-colors"
                      style={{ background: 'var(--bg-input)', border: '1px solid var(--border-glass)', color: 'var(--text-primary)' }}
                    />
                    <button 
                      onClick={handleSave}
                      className="text-white p-3 rounded-2xl shadow-sm transition-colors"
                      style={{ background: 'var(--accent)' }}
                    >
                      <Check size={24} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between rounded-2xl px-5 py-3.5" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                    <span className="font-semibold text-lg" style={{ color: 'var(--text-heading)' }}>{profile.name || "Add a display name"}</span>
                    <button 
                      onClick={() => setIsEditing(true)}
                      className="text-sm font-bold"
                      style={{ color: 'var(--accent)' }}
                    >
                      Edit
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-widest pl-2 block mb-2" style={{ color: 'var(--text-muted)' }}>Email Address</label>
                <div className="flex items-center gap-3 rounded-2xl px-5 py-3.5 cursor-not-allowed" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-card)', opacity: 0.8 }}>
                  <Mail size={18} style={{ color: 'var(--text-muted)' }} />
                  <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>{profile.email}</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-widest pl-2 block mb-2" style={{ color: 'var(--text-muted)' }}>Account Created</label>
                <div className="flex items-center gap-3 px-5 py-2">
                  <Calendar size={18} style={{ color: 'var(--text-muted)' }} />
                  <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>{joinDate}</span>
                </div>
              </div>

            </div>
          </div>
        </div>

        <div className="mt-8 backdrop-blur-xl rounded-[32px] p-8" style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', boxShadow: 'var(--shadow-sm)' }}>
          <h2 className="text-xs font-bold uppercase tracking-widest pl-2 mb-4" style={{ color: 'var(--text-muted)' }}>Account</h2>
          <button
            onClick={() => {
              localStorage.removeItem("token");
              nav("/");
            }}
            className="w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl font-semibold transition-colors cursor-pointer"
            style={{ background: isDark ? 'rgba(239, 68, 68, 0.1)' : 'rgba(239, 68, 68, 0.05)', color: '#ef4444', border: isDark ? '1px solid rgba(239, 68, 68, 0.2)' : '1px solid rgba(239, 68, 68, 0.1)' }}
          >
            <LogOut size={18} />
            Log Out
          </button>
        </div>

      </div>

      {cropImage && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] p-6 w-full max-w-sm shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-slate-800">Crop Profile Picture</h3>
              <button 
                onClick={() => setCropImage(null)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div 
              className="relative mx-auto overflow-hidden rounded-full bg-slate-100 cursor-grab active:cursor-grabbing select-none"
              style={{ width: 280, height: 280 }}
              onMouseDown={handleCropMouseDown}
              onMouseMove={handleCropMouseMove}
              onMouseUp={handleCropMouseUp}
              onMouseLeave={handleCropMouseUp}
              onTouchStart={handleCropMouseDown}
              onTouchMove={handleCropMouseMove}
              onTouchEnd={handleCropMouseUp}
              onWheel={handleCropWheel}
            >
              <img 
                ref={cropImgRef}
                src={cropImage} 
                alt="Crop preview"
                draggable={false}
                onLoad={handleImageLoad}
                className="absolute pointer-events-none"
                style={{ 
                  left: `calc(50% + ${cropOffset.x}px)`, 
                  top: `calc(50% + ${cropOffset.y}px)`,
                  transform: `translate(-50%, -50%) scale(${cropBaseScale * cropZoom})`,
                  maxWidth: 'none'
                }}
              />
              <div 
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{ boxShadow: 'inset 0 0 0 3px rgba(197, 223, 139, 0.8)' }}
              />
            </div>

            <div className="flex items-center justify-center gap-4 mt-4">
              <button 
                onClick={() => setCropZoom(prev => Math.max(0.5, prev - 0.15))}
                className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
              >
                <ZoomOut size={18} />
              </button>
              <div className="flex-1 max-w-[140px]">
                <input 
                  type="range" 
                  min="0.5" 
                  max="4" 
                  step="0.05" 
                  value={cropZoom}
                  onChange={(e) => setCropZoom(parseFloat(e.target.value))}
                  className="w-full accent-[#8fa747] h-1.5 cursor-pointer"
                />
              </div>
              <button 
                onClick={() => setCropZoom(prev => Math.min(4, prev + 0.15))}
                className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
              >
                <ZoomIn size={18} />
              </button>
            </div>

            <p className="text-[10px] text-center text-slate-400 mt-2 font-medium">Drag to reposition • Scroll to zoom</p>

            <div className="flex gap-3 mt-5">
              <button 
                onClick={() => setCropImage(null)}
                className="flex-1 py-3 rounded-2xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleCropConfirm}
                disabled={avatarUploading}
                className="flex-1 py-3 rounded-2xl bg-[#8fa747] hover:bg-[#7d9240] text-white font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {avatarUploading ? (
                  <div className="w-5 h-5 border-2 border-white/80 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Check size={18} />
                    Confirm
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
