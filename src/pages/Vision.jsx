import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Link2, Upload, ArrowLeft, Trash2, Image as ImageIcon } from 'lucide-react';
import { useNavigate, NavLink } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import MathLoader from '../components/MathLoader';

const API = 'http://localhost:5000/api';
const SERVER = 'http://localhost:5000';

export default function Vision() {
  const nav = useNavigate();
  const [pins, setPins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addMode, setAddMode] = useState(null); // 'url' | 'upload'
  const [urlInput, setUrlInput] = useState('');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const fileRef = useRef(null);

  const fetchPins = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch(`${API}/vision`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setPins(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch pins:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPins(); }, [fetchPins]);

  const resolveImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${SERVER}${url}`;
  };

  const addPinFromUrl = async () => {
    if (!urlInput.trim()) return;
    setUploading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch(`${API}/vision/url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ imageUrl: urlInput.trim(), caption })
      });
      if (res.ok) {
        const pin = await res.json();
        setPins(prev => [pin, ...prev]);
        setUrlInput('');
        setCaption('');
        setShowAddModal(false);
        setAddMode(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const addPinFromFile = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('image', file);
      formData.append('caption', caption);
      const res = await apiFetch(`${API}/vision/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        const pin = await res.json();
        setPins(prev => [pin, ...prev]);
        setCaption('');
        setShowAddModal(false);
        setAddMode(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const deletePin = async (id) => {
    setDeletingId(id);
    try {
      const token = localStorage.getItem('token');
      await apiFetch(`${API}/vision/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      setPins(prev => prev.filter(p => p._id !== id));
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  const navLinks = [
    { to: '/dashboard', label: 'Home' },
    { to: '/mood', label: 'Mood' },
    { to: '/focus', label: 'Focus' },
    { to: '/goals', label: 'Goals' },
  ];

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(135deg, #f6fae8 0%, #edf5d8 30%, #e8f2cc 60%, #f0f7e0 100%)'
      }}>
        <MathLoader text="Loading your vision..." />
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh', fontFamily: "'Inter', sans-serif",
      background: 'linear-gradient(135deg, #f6fae8 0%, #edf5d8 30%, #e8f2cc 60%, #f0f7e0 100%)',
      position: 'relative'
    }}>
      {/* Ambient background */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: 384, background: 'linear-gradient(to bottom, rgba(255,255,255,0.5), transparent)', pointerEvents: 'none' }} />

      {/* Header */}
      <header style={{ position: 'relative', zIndex: 10, maxWidth: 1152, margin: '0 auto', padding: '24px 24px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 20, fontWeight: 900, color: '#1e293b', letterSpacing: '-0.5px' }}>humanOS</span>
          <nav style={{
            display: 'flex', alignItems: 'center', gap: 4,
            background: 'rgba(255,255,255,0.4)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.5)', borderRadius: 999,
            padding: '6px 8px'
          }}>
            {navLinks.map(link => (
              <NavLink key={link.to} to={link.to}
                style={({ isActive }) => ({
                  padding: '8px 20px', borderRadius: 999, fontSize: 14, fontWeight: 600,
                  textDecoration: 'none', transition: 'all 0.3s',
                  background: isActive ? '#fff' : 'transparent',
                  color: isActive ? '#1e293b' : '#64748b',
                  boxShadow: isActive ? '0 1px 4px rgba(0,0,0,0.06)' : 'none'
                })}
              >{link.label}</NavLink>
            ))}
          </nav>
          <button onClick={() => nav('/profile')} style={{
            width: 40, height: 40, borderRadius: '50%', border: 'none',
            background: '#c5df8b', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <span style={{ fontWeight: 700, color: '#fff', fontSize: 14 }}>👁</span>
          </button>
        </div>
      </header>

      {/* Page Title */}
      <div style={{ position: 'relative', zIndex: 10, maxWidth: 1152, margin: '0 auto', padding: '32px 24px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <div>
            <span style={{
              display: 'inline-block', padding: '4px 12px', borderRadius: 999,
              background: '#e2f4c6', color: '#5c8a1a', fontSize: 11, fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12
            }}>Dream Board</span>
            <h1 style={{ fontSize: 40, fontWeight: 900, color: '#1e293b', letterSpacing: '-0.02em', margin: 0, lineHeight: 1.1 }}>
              Your <span style={{ fontStyle: 'italic', fontFamily: 'Georgia, serif', color: '#3d5a0f' }}>Vision</span> Board
            </h1>
            <p style={{ fontSize: 15, color: '#64748b', fontWeight: 500, marginTop: 8, maxWidth: 500 }}>
              Pin what inspires you. Your dreams, aspirations, and the life you're building towards.
            </p>
          </div>
        </div>
      </div>

      {/* Masonry Grid */}
      <div style={{ position: 'relative', zIndex: 10, maxWidth: 1152, margin: '0 auto', padding: '32px 24px 60px' }}>
        <div style={{
          columnCount: 3, columnGap: 16,
        }}
        className="vision-masonry"
        >
          {/* Pin Cards */}
          {pins.map((pin, i) => (
            <motion.div
              key={pin._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              style={{
                breakInside: 'avoid', marginBottom: 16,
                borderRadius: 20, overflow: 'hidden', position: 'relative',
                background: '#fff',
                boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                border: '1px solid rgba(255,255,255,0.6)',
              }}
              className="vision-pin"
            >
              <img
                src={resolveImageUrl(pin.imageUrl)}
                alt={pin.caption || 'Vision pin'}
                loading="lazy"
                referrerPolicy="no-referrer"
                style={{
                  width: '100%', display: 'block',
                  borderRadius: pin.caption ? '20px 20px 0 0' : 20,
                }}
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.querySelector('.pin-fallback').style.display = 'flex';
                }}
              />
              <div className="pin-fallback" style={{
                display: 'none', minHeight: 160,
                background: 'linear-gradient(135deg, #e2f4c6, #f0f8e3)',
                alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8,
                borderRadius: pin.caption ? '20px 20px 0 0' : 20,
              }}>
                <ImageIcon size={28} color="#94a3b8" strokeWidth={1.5} />
                <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600 }}>Image couldn't load</span>
              </div>
              {pin.caption && (
                <div style={{ padding: '12px 14px' }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', lineHeight: 1.4 }}>{pin.caption}</span>
                </div>
              )}
              {/* Delete button on hover */}
              <button
                onClick={(e) => { e.stopPropagation(); deletePin(pin._id); }}
                className="vision-pin-delete"
                style={{
                  position: 'absolute', top: 10, right: 10,
                  width: 32, height: 32, borderRadius: 10,
                  background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)',
                  border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: 0, transition: 'opacity 0.2s'
                }}
              >
                {deletingId === pin._id ? (
                  <div style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid #fff', borderTopColor: 'transparent', animation: 'spin 0.6s linear infinite' }} />
                ) : (
                  <Trash2 size={14} color="#fff" />
                )}
              </button>
            </motion.div>
          ))}

          {/* Add Pin Card — always LAST */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => { setShowAddModal(true); setAddMode(null); }}
            style={{
              breakInside: 'avoid', marginBottom: 16,
              minHeight: pins.length === 0 ? 280 : 200,
              borderRadius: 20,
              border: '2.5px dashed rgba(107,158,31,0.35)',
              background: 'rgba(255,255,255,0.4)',
              backdropFilter: 'blur(20px)',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: 12,
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
          >
            <div style={{
              width: 52, height: 52, borderRadius: 16,
              background: 'linear-gradient(135deg, #e2f4c6, #c5df8b)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(107,158,31,0.2)'
            }}>
              <Plus size={24} color="#3d5a0f" strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#3d5a0f' }}>Add a Pin</span>
            <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>Upload or paste image URL</span>
          </motion.div>
        </div>
      </div>

      {/* Add Pin Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => { setShowAddModal(false); setAddMode(null); }}
            style={{
              position: 'fixed', inset: 0, zIndex: 100,
              background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(8px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: 16
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              style={{
                background: '#fff', borderRadius: 28,
                padding: 32, width: '100%', maxWidth: 420,
                boxShadow: '0 24px 80px rgba(0,0,0,0.15)',
                border: '1px solid rgba(255,255,255,0.6)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <h3 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b', margin: 0 }}>
                  {addMode === 'url' ? 'Paste Image URL' : addMode === 'upload' ? 'Upload Image' : 'Add a Pin'}
                </h3>
                <button onClick={() => { setShowAddModal(false); setAddMode(null); }}
                  style={{
                    width: 36, height: 36, borderRadius: 10,
                    background: '#f1f5f9', border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                  <X size={18} color="#64748b" />
                </button>
              </div>

              {!addMode ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <button onClick={() => setAddMode('upload')}
                    style={{
                      padding: '20px 24px', borderRadius: 18,
                      background: 'linear-gradient(135deg, rgba(226,244,198,0.5), rgba(197,223,139,0.3))',
                      border: '1px solid rgba(197,223,139,0.4)',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14,
                      transition: 'all 0.2s'
                    }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 12,
                      background: '#e2f4c6', display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      <Upload size={20} color="#3d5a0f" />
                    </div>
                    <div style={{ textAlign: 'left' }}>
                      <span style={{ fontSize: 15, fontWeight: 700, color: '#1e293b', display: 'block' }}>Upload from Computer</span>
                      <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>JPG, PNG, GIF, WebP up to 10MB</span>
                    </div>
                  </button>

                  <button onClick={() => setAddMode('url')}
                    style={{
                      padding: '20px 24px', borderRadius: 18,
                      background: 'rgba(241,245,249,0.6)',
                      border: '1px solid rgba(226,232,240,0.6)',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14,
                      transition: 'all 0.2s'
                    }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 12,
                      background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      <Link2 size={20} color="#64748b" />
                    </div>
                    <div style={{ textAlign: 'left' }}>
                      <span style={{ fontSize: 15, fontWeight: 700, color: '#1e293b', display: 'block' }}>Paste Image URL</span>
                      <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>From Pinterest, Unsplash, etc.</span>
                    </div>
                  </button>
                </div>
              ) : addMode === 'url' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <button onClick={() => setAddMode(null)} style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 6, padding: 0,
                    fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 4
                  }}>
                    <ArrowLeft size={14} /> Back
                  </button>
                  <input
                    type="url"
                    value={urlInput}
                    onChange={e => setUrlInput(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    autoFocus
                    style={{
                      width: '100%', padding: '14px 16px', borderRadius: 14,
                      border: '1px solid #e2e8f0', fontSize: 14, fontWeight: 500,
                      outline: 'none', boxSizing: 'border-box',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={e => e.target.style.borderColor = '#6b9e1f'}
                    onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                  />
                  <input
                    type="text"
                    value={caption}
                    onChange={e => setCaption(e.target.value)}
                    placeholder="Caption (optional)"
                    style={{
                      width: '100%', padding: '12px 16px', borderRadius: 14,
                      border: '1px solid #e2e8f0', fontSize: 14, fontWeight: 500,
                      outline: 'none', boxSizing: 'border-box'
                    }}
                  />
                  {urlInput && (
                    <div style={{
                      borderRadius: 14, overflow: 'hidden',
                      border: '1px solid #e2e8f0', maxHeight: 180
                    }}>
                      <img src={urlInput} alt="Preview" style={{ width: '100%', display: 'block', objectFit: 'cover', maxHeight: 180 }}
                        onError={e => e.target.style.display = 'none'} />
                    </div>
                  )}
                  <button onClick={addPinFromUrl} disabled={!urlInput.trim() || uploading}
                    style={{
                      width: '100%', padding: '14px', borderRadius: 14, border: 'none',
                      background: urlInput.trim() ? 'linear-gradient(135deg, #3d5a0f, #6b9e1f)' : '#e2e8f0',
                      color: urlInput.trim() ? '#fff' : '#94a3b8',
                      fontSize: 15, fontWeight: 700, cursor: urlInput.trim() ? 'pointer' : 'not-allowed',
                      transition: 'all 0.2s'
                    }}>
                    {uploading ? 'Adding...' : 'Add Pin'}
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <button onClick={() => setAddMode(null)} style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 6, padding: 0,
                    fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 4
                  }}>
                    <ArrowLeft size={14} /> Back
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
                    onChange={e => { if (e.target.files[0]) addPinFromFile(e.target.files[0]); }} />
                  <div
                    onClick={() => fileRef.current?.click()}
                    onDragOver={e => { e.preventDefault(); e.currentTarget.style.borderColor = '#6b9e1f'; }}
                    onDragLeave={e => e.currentTarget.style.borderColor = 'rgba(107,158,31,0.3)'}
                    onDrop={e => { e.preventDefault(); if (e.dataTransfer.files[0]) addPinFromFile(e.dataTransfer.files[0]); }}
                    style={{
                      padding: '48px 24px', borderRadius: 18,
                      border: '2px dashed rgba(107,158,31,0.3)',
                      background: 'rgba(226,244,198,0.2)',
                      display: 'flex', flexDirection: 'column',
                      alignItems: 'center', gap: 12, cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}>
                    {uploading ? (
                      <MathLoader text="Uploading..." />
                    ) : (
                      <>
                        <ImageIcon size={36} color="#6b9e1f" strokeWidth={1.5} />
                        <span style={{ fontSize: 14, fontWeight: 600, color: '#3d5a0f' }}>Click or drag image here</span>
                        <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>JPG, PNG, GIF, WebP • Max 10MB</span>
                      </>
                    )}
                  </div>
                  <input
                    type="text"
                    value={caption}
                    onChange={e => setCaption(e.target.value)}
                    placeholder="Caption (optional)"
                    style={{
                      width: '100%', padding: '12px 16px', borderRadius: 14,
                      border: '1px solid #e2e8f0', fontSize: 14, fontWeight: 500,
                      outline: 'none', boxSizing: 'border-box'
                    }}
                  />
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }

        .vision-masonry {
          column-count: 3;
        }
        @media (max-width: 900px) {
          .vision-masonry { column-count: 2; }
        }
        @media (max-width: 560px) {
          .vision-masonry { column-count: 1; }
        }

        .vision-pin:hover .vision-pin-delete {
          opacity: 1 !important;
        }
      `}</style>
    </div>
  );
}