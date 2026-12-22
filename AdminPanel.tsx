import React, { useState, useRef } from 'react';
import {
  X, Lock, LogOut, Plus, Trash2, Edit3, Upload, Image as ImageIcon,
  FolderPlus, Settings, Download, RotateCcw, CheckCircle2,
  UserCheck, ShoppingBag, ExternalLink, Video, Sparkles, Search, Copy
} from 'lucide-react';
import {
  DynamicContent,
  PortfolioItem,
  ProjectSection,
  SECTION_META,
  GalleryItem,
  compressImageFile,
  downloadJson,
  getAdminPassword,
  setAdminPassword,
  getDefaultContent,
} from '../utils/storage';
import { parseVideoUrl } from '../utils/videoEmbed';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  content: DynamicContent;
  onUpdate: (next: DynamicContent) => void;
}

type AdminTab = 'projects' | 'photos' | 'seo' | 'settings';

export const AdminPanel: React.FC<AdminPanelProps> = ({ isOpen, onClose, content, onUpdate }) => {
  const [unlocked, setUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState<AdminTab>('projects');
  const [filterSec, setFilterSec] = useState<'all' | ProjectSection>('all');
  const [toast, setToast] = useState('');

  // Project form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [section, setSection] = useState<ProjectSection>('2d');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [tags, setTags] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [autoplay, setAutoplay] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [status, setStatus] = useState<PortfolioItem['status']>('Completed');

  // Photo upload state
  const [photoTitle, setPhotoTitle] = useState('');
  const [photoCat, setPhotoCat] = useState('Portfolio');
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const photoFileRef = useRef<HTMLInputElement>(null);
  const thumbFileRef = useRef<HTMLInputElement>(null);
  const importFileRef = useRef<HTMLInputElement>(null);

  // Password change state
  const [newPass, setNewPass] = useState('');
  const [seoDraft, setSeoDraft] = useState(content.seo);

  const extractGscToken = (raw: string) => {
    const m = raw.match(/content=["']([^"']+)["']/i);
    return (m ? m[1] : raw).trim();
  };

  const downloadText = (text: string, filename: string, mime = 'text/plain') => {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === getAdminPassword()) {
      setUnlocked(true);
      setAuthError('');
      setPasswordInput('');
    } else {
      setAuthError('Wrong password! Default password is: hasan2026');
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDesc('');
    setTags('');
    setVideoUrl('');
    setLiveUrl('');
    setThumbnail('');
    setAutoplay(true);
    setFeatured(false);
    setStatus('Completed');
  };

  const handleThumbUpload = async (file?: File) => {
    if (!file) return;
    try {
      setUploading(true);
      const dataUrl = await compressImageFile(file, 1280, 0.84);
      setThumbnail(dataUrl);
      notify('High-res thumbnail ready!');
    } catch {
      notify('Thumbnail upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const parsedVid = parseVideoUrl(videoUrl, autoplay);
    const finalThumb = thumbnail || parsedVid.autoThumbnail || undefined;

    const item: PortfolioItem = {
      id: editingId || `proj_${Date.now()}`,
      section,
      title: title.trim(),
      description: desc.trim() || 'Uploaded via Admin Panel.',
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      videoUrl: videoUrl.trim() || undefined,
      liveUrl: liveUrl.trim() || undefined,
      thumbnail: finalThumb,
      autoplay,
      featured,
      status,
      createdAt: new Date().toLocaleDateString(),
    };

    const nextProjects = editingId
      ? content.projects.map((p) => (p.id === editingId ? item : p))
      : [item, ...content.projects];

    onUpdate({ ...content, projects: nextProjects });
    notify(editingId ? 'Project updated!' : `Added to ${SECTION_META.find((s) => s.id === section)?.label}!`);
    resetForm();
  };

  const startEdit = (p: PortfolioItem) => {
    setEditingId(p.id);
    setSection(p.section);
    setTitle(p.title);
    setDesc(p.description);
    setTags(p.tags.join(', '));
    setVideoUrl(p.videoUrl || '');
    setLiveUrl(p.liveUrl || '');
    setThumbnail(p.thumbnail || '');
    setAutoplay(p.autoplay !== false);
    setFeatured(Boolean(p.featured));
    setStatus(p.status || 'Completed');
    setTab('projects');
  };

  const deleteProject = (id: string) => {
    onUpdate({ ...content, projects: content.projects.filter((p) => p.id !== id) });
    if (editingId === id) resetForm();
    notify('Project deleted.');
  };

  const handleAddPhotoFiles = async (files: FileList | null) => {
    if (!files || !files.length) return;
    setUploading(true);
    try {
      const added: GalleryItem[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        const dataUrl = await compressImageFile(file, 1280, 0.84);
        added.push({
          id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          title: photoTitle.trim() || file.name.replace(/\.[^.]+$/, ''),
          category: photoCat,
          imageUrl: dataUrl,
          createdAt: new Date().toLocaleDateString(),
        });
      }
      if (added.length) {
        onUpdate({ ...content, gallery: [...added, ...content.gallery] });
        setPhotoTitle('');
        notify(`${added.length} photo(s) uploaded!`);
      }
    } catch {
      notify('Could not process image.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddPhotoByUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoUrlInput.trim()) return;
    const item: GalleryItem = {
      id: `img_${Date.now()}`,
      title: photoTitle.trim() || 'Uploaded Photo',
      category: photoCat,
      imageUrl: photoUrlInput.trim(),
      createdAt: new Date().toLocaleDateString(),
    };
    onUpdate({ ...content, gallery: [item, ...content.gallery] });
    setPhotoUrlInput('');
    setPhotoTitle('');
    notify('Photo added from URL!');
  };

  const deletePhoto = (id: string) => {
    onUpdate({ ...content, gallery: content.gallery.filter((g) => g.id !== id) });
    notify('Photo removed.');
  };

  const handleImportJson = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<DynamicContent>;
        const defaults = getDefaultContent();
        onUpdate({
          profileImage: parsed.profileImage || defaults.profileImage,
          nexvionLogo: parsed.nexvionLogo || defaults.nexvionLogo,
          projects: Array.isArray(parsed.projects) ? parsed.projects : defaults.projects,
          gallery: Array.isArray(parsed.gallery) ? parsed.gallery : defaults.gallery,
          seo: { ...defaults.seo, ...(parsed.seo || {}) },
        });
        notify('content.json imported!');
      } catch {
        notify('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.trim().length < 4) {
      notify('Password must be at least 4 characters.');
      return;
    }
    setAdminPassword(newPass.trim());
    setNewPass('');
    notify('Password updated!');
  };

  const visibleProjects = filterSec === 'all'
    ? content.projects
    : content.projects.filter((p) => p.section === filterSec);

  const previewParsed = parseVideoUrl(videoUrl, true);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md">
      <div className="relative w-full max-w-5xl max-h-[92vh] flex flex-col rounded-3xl glass-panel border border-white/15 overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.8)]">
        {/* Top bar */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-[#0c0e14]/75">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-accent/20 border border-accent2/40 flex items-center justify-center text-accent2">
              <Lock size={16} />
            </span>
            <div>
              <h2 className="font-display font-bold text-base leading-tight">Portfolio Admin Panel</h2>
              <p className="text-[11px] text-muted">Manage Websites, UI/UX, 2D, 3D, Motion &amp; YT/FB Auto-Play Videos</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {unlocked && (
              <button
                onClick={() => setUnlocked(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border border-white/15 hover:bg-white/10 transition"
              >
                <LogOut size={13} /> Lock
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-full border border-white/15 hover:bg-accent/40 transition"
              aria-label="Close Admin Panel"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Toast */}
        {toast && (
          <div className="absolute top-16 right-5 z-20 flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-medium backdrop-blur-xl">
            <CheckCircle2 size={14} /> {toast}
          </div>
        )}

        {!unlocked ? (
          <form onSubmit={handleLogin} className="p-10 sm:p-14 flex flex-col items-center justify-center text-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent/30 to-accent2/10 border border-accent2/40 flex items-center justify-center text-accent2 shadow-lg shadow-accent/20">
              <Lock size={28} />
            </div>
            <div>
              <h3 className="font-display text-2xl font-bold mb-1">Admin Access</h3>
              <p className="text-sm text-muted max-w-sm">
                Upload all your 2D, 3D, Motion, UI/UX, and Website projects with YouTube/Facebook auto-play links.
              </p>
            </div>
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Enter admin password"
              autoFocus
              className="w-full max-w-xs px-4 py-3 rounded-xl bg-bg/90 border border-white/15 text-center outline-none focus:border-accent2"
            />
            {authError && <p className="text-xs text-rose-400">{authError}</p>}
            <button
              type="submit"
              className="w-full max-w-xs py-3 rounded-full font-semibold bg-gradient-to-r from-accent to-accent2 hover:opacity-95 transition"
            >
              Unlock Dashboard
            </button>
            <p className="text-[11px] text-muted">Default password: <code className="text-white/90">hasan2026</code></p>
          </form>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="px-5 pt-3 border-b border-white/10 flex gap-2 overflow-x-auto bg-[#0b0d13]/55">
              {[
                { id: 'projects' as AdminTab, label: `All Projects (${content.projects.length})`, icon: FolderPlus },
                { id: 'photos' as AdminTab, label: `Photos & Gallery (${content.gallery.length})`, icon: ImageIcon },
                { id: 'seo' as AdminTab, label: 'SEO & Search Console', icon: Search },
                { id: 'settings' as AdminTab, label: 'Sync & Settings', icon: Settings },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition ${
                      tab === t.id ? 'border-accent2 text-white' : 'border-transparent text-muted hover:text-white'
                    }`}
                  >
                    <Icon size={14} /> {t.label}
                  </button>
                );
              })}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {tab === 'projects' && (
                <div className="grid lg:grid-cols-[1.05fr_1.15fr] gap-6">
                  {/* Form */}
                  <form onSubmit={handleSaveProject} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                    <h3 className="font-display font-bold text-sm flex items-center gap-2">
                      <Plus size={15} className="text-accent2" />
                      {editingId ? 'Edit Project' : 'Upload New Project'}
                    </h3>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[10px] uppercase tracking-wider text-muted block mb-1">Section</label>
                        <select
                          value={section}
                          onChange={(e) => setSection(e.target.value as ProjectSection)}
                          className="w-full px-3 py-2.5 rounded-xl bg-bg/95 border border-white/10 text-sm outline-none focus:border-accent2"
                        >
                          {SECTION_META.map((s) => (
                            <option key={s.id} value={s.id}>{s.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] uppercase tracking-wider text-muted block mb-1">Status</label>
                        <select
                          value={status}
                          onChange={(e) => setStatus(e.target.value as PortfolioItem['status'])}
                          className="w-full px-3 py-2.5 rounded-xl bg-bg/95 border border-white/10 text-sm outline-none focus:border-accent2"
                        >
                          <option value="Completed">Completed</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Experimental">Experimental</option>
                          <option value="Concept">Concept</option>
                        </select>
                      </div>
                    </div>

                    <input
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Project Title"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-bg/95 border border-white/10 text-sm outline-none focus:border-accent2"
                    />

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-accent2 font-semibold flex items-center gap-1 mb-1">
                        <Video size={11} /> YouTube / Facebook / MP4 Video Link (Auto-Plays!)
                      </label>
                      <input
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="Paste YT, YT Shorts, FB Video/Reel, or MP4 link"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-bg/95 border border-accent2/35 text-sm outline-none focus:border-accent2"
                      />
                      {previewParsed.type !== 'none' && (
                        <div className="mt-2 rounded-xl overflow-hidden border border-white/10 bg-black aspect-video relative">
                          {previewParsed.type === 'mp4' ? (
                            <video src={previewParsed.embedUrl} muted autoPlay loop playsInline className="w-full h-full object-cover" />
                          ) : (
                            <iframe src={previewParsed.embedUrl} title="Preview" className="w-full h-full border-0" allow="autoplay; encrypted-media" />
                          )}
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/75 text-emerald-300 border border-white/15">
                            Live {previewParsed.type.toUpperCase()} Preview
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-2.5">
                      <input
                        value={liveUrl}
                        onChange={(e) => setLiveUrl(e.target.value)}
                        placeholder="Live Website / External Link"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-bg/95 border border-white/10 text-sm outline-none focus:border-accent2"
                      />
                      <input
                        value={tags}
                        onChange={(e) => setTags(e.target.value)}
                        placeholder="Tools (Blender, Figma, React...)"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-bg/95 border border-white/10 text-sm outline-none focus:border-accent2"
                      />
                    </div>

                    <textarea
                      rows={2}
                      value={desc}
                      onChange={(e) => setDesc(e.target.value)}
                      placeholder="Short description..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-bg/95 border border-white/10 text-sm outline-none focus:border-accent2"
                    />

                    {/* Thumbnail Upload */}
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        ref={thumbFileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleThumbUpload(e.target.files?.[0])}
                      />
                      <button
                        type="button"
                        onClick={() => thumbFileRef.current?.click()}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs transition"
                      >
                        <Upload size={13} /> {uploading ? 'Optimizing...' : 'Upload High-Res Thumbnail'}
                      </button>
                      {(thumbnail || previewParsed.autoThumbnail) && (
                        <div className="flex items-center gap-2">
                          <img
                            src={thumbnail || previewParsed.autoThumbnail}
                            alt="Thumbnail preview"
                            className="w-12 h-9 rounded-lg object-cover border border-white/15"
                          />
                          {thumbnail && (
                            <button type="button" onClick={() => setThumbnail('')} className="text-[11px] text-rose-400 hover:underline">
                              Remove
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Toggles */}
                    <div className="flex flex-wrap items-center gap-5 pt-1 text-xs">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={autoplay}
                          onChange={(e) => setAutoplay(e.target.checked)}
                          className="accent-rose-600 w-4 h-4"
                        />
                        Auto-Play video without clicking
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={featured}
                          onChange={(e) => setFeatured(e.target.checked)}
                          className="accent-rose-600 w-4 h-4"
                        />
                        <Sparkles size={12} className="text-accent2" /> Featured Badge
                      </label>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        type="submit"
                        className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-accent to-accent2 hover:opacity-95 transition"
                      >
                        {editingId ? 'Save Changes' : 'Add Project to Portfolio'}
                      </button>
                      {editingId && (
                        <button
                          type="button"
                          onClick={resetForm}
                          className="px-4 py-2.5 rounded-xl text-sm border border-white/15 hover:bg-white/10 transition"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>

                  {/* List */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        onClick={() => setFilterSec('all')}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition ${
                          filterSec === 'all' ? 'bg-accent border-transparent text-white' : 'border-white/10 text-muted hover:text-white'
                        }`}
                      >
                        All ({content.projects.length})
                      </button>
                      {SECTION_META.map((s) => {
                        const count = content.projects.filter((p) => p.section === s.id).length;
                        return (
                          <button
                            key={s.id}
                            onClick={() => setFilterSec(s.id)}
                            className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition ${
                              filterSec === s.id ? 'bg-accent border-transparent text-white' : 'border-white/10 text-muted hover:text-white'
                            }`}
                          >
                            {s.label} ({count})
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                      {visibleProjects.map((p) => {
                        const parsed = parseVideoUrl(p.videoUrl);
                        const thumb = p.thumbnail || parsed.autoThumbnail;
                        return (
                          <div key={p.id} className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 flex items-start gap-3">
                            {thumb ? (
                              <img src={thumb} alt={p.title} className="w-20 h-14 rounded-xl object-cover shrink-0 border border-white/10" />
                            ) : (
                              <div className="w-20 h-14 rounded-xl bg-accent/15 border border-accent2/25 flex items-center justify-center text-accent2 shrink-0 text-[10px] font-bold uppercase">
                                {p.section}
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-[10px] font-bold uppercase text-accent2">
                                  {SECTION_META.find((s) => s.id === p.section)?.label}
                                </span>
                                {parsed.type !== 'none' && (
                                  <span className="px-1.5 py-0.2 rounded bg-white/10 text-[9px] text-emerald-300 uppercase">
                                    {parsed.type} • Auto
                                  </span>
                                )}
                              </div>
                              <p className="font-semibold text-sm truncate">{p.title}</p>
                              <p className="text-xs text-muted line-clamp-2 mt-0.5">{p.description}</p>
                            </div>
                            <div className="flex flex-col gap-1.5 shrink-0">
                              <button
                                onClick={() => startEdit(p)}
                                className="p-1.5 rounded-lg border border-white/10 hover:border-white/30 text-muted hover:text-white"
                                title="Edit"
                              >
                                <Edit3 size={13} />
                              </button>
                              <button
                                onClick={() => deleteProject(p.id)}
                                className="p-1.5 rounded-lg border border-white/10 hover:border-rose-500/50 text-muted hover:text-rose-400"
                                title="Delete"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                      {visibleProjects.length === 0 && (
                        <p className="text-xs text-muted p-6 rounded-2xl border border-white/10 bg-white/[0.02] text-center">
                          No projects in this section yet. Add one using the form on the left!
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* PHOTOS & GALLERY */}
              {tab === 'photos' && (
                <div className="space-y-5">
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <input
                        value={photoTitle}
                        onChange={(e) => setPhotoTitle(e.target.value)}
                        placeholder="Photo caption / title"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-bg/95 border border-white/10 text-sm outline-none focus:border-accent2"
                      />
                      <select
                        value={photoCat}
                        onChange={(e) => setPhotoCat(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-bg/95 border border-white/10 text-sm outline-none focus:border-accent2"
                      >
                        <option value="Photography">Photography</option>
                        <option value="Portrait">Portrait</option>
                        <option value="Nature">Nature</option>
                        <option value="Travel">Travel</option>
                        <option value="Portfolio">Portfolio</option>
                        <option value="3D Render">3D Render</option>
                        <option value="UI/UX">UI/UX</option>
                        <option value="Nexvion">Nexvion</option>
                      </select>
                    </div>
                    <div
                      onClick={() => photoFileRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleAddPhotoFiles(e.dataTransfer.files);
                      }}
                      className="cursor-pointer rounded-2xl border-2 border-dashed border-white/20 hover:border-accent2/70 bg-white/[0.02] p-6 text-center transition"
                    >
                      <input
                        ref={photoFileRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => handleAddPhotoFiles(e.target.files)}
                      />
                      <Upload className="mx-auto text-accent2 mb-2" size={24} />
                      <p className="text-sm font-semibold">
                        {uploading ? 'Optimizing...' : 'Click or Drag & Drop Photos Here'}
                      </p>
                      <p className="text-xs text-muted mt-1">JPG, PNG, WebP (auto-compressed for Netlify speed)</p>
                    </div>
                    <form onSubmit={handleAddPhotoByUrl} className="flex gap-2">
                      <input
                        value={photoUrlInput}
                        onChange={(e) => setPhotoUrlInput(e.target.value)}
                        placeholder="Or paste image URL (https://...)"
                        className="flex-1 px-3.5 py-2 rounded-xl bg-bg/95 border border-white/10 text-sm outline-none focus:border-accent2"
                      />
                      <button type="submit" className="px-4 py-2 rounded-xl text-xs font-semibold border border-accent2/50 bg-accent/20 hover:bg-accent transition">
                        Add URL
                      </button>
                    </form>
                  </div>

                  {content.gallery.length === 0 ? (
                    <p className="text-sm text-muted p-6 rounded-2xl bg-white/[0.02] border border-white/10 text-center">
                      No photos uploaded yet. Upload above to display them in the Visual Gallery or set as your Profile Photo!
                    </p>
                  ) : (
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {content.gallery.map((g) => (
                        <div key={g.id} className="rounded-2xl overflow-hidden bg-white/[0.03] border border-white/10 flex flex-col">
                          <div className="aspect-[4/3] bg-black/50 overflow-hidden">
                            <img src={g.imageUrl} alt={g.title} className="w-full h-full object-cover" />
                          </div>
                          <div className="p-3 space-y-2">
                            <div>
                              <p className="font-semibold text-xs truncate">{g.title}</p>
                              <p className="text-[10px] text-accent2">{g.category} • {g.createdAt}</p>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                onClick={() => {
                                  onUpdate({ ...content, profileImage: g.imageUrl });
                                  notify('Profile & 3D ID Card photo updated!');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-white/5 border border-white/15 hover:border-accent2 transition"
                              >
                                <UserCheck size={11} /> Profile
                              </button>
                              <button
                                onClick={() => {
                                  onUpdate({ ...content, nexvionLogo: g.imageUrl });
                                  notify('Nexvion logo updated!');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-white/5 border border-white/15 hover:border-accent2 transition"
                              >
                                <ShoppingBag size={11} /> Logo
                              </button>
                              <button
                                onClick={() => deletePhoto(g.id)}
                                className="ml-auto inline-flex items-center p-1 rounded-lg text-rose-400 hover:bg-rose-500/15"
                                title="Delete photo"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SEO & GOOGLE SEARCH CONSOLE */}
              {tab === 'seo' && (
                <div className="grid lg:grid-cols-[1.25fr_0.95fr] gap-5">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const cleaned = {
                        ...seoDraft,
                        googleSiteVerification: extractGscToken(seoDraft.googleSiteVerification),
                      };
                      setSeoDraft(cleaned);
                      onUpdate({ ...content, seo: cleaned });
                      notify('SEO & Search Console settings saved!');
                    }}
                    className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3.5"
                  >
                    <h3 className="font-display font-bold text-sm text-accent2">Google Search Console &amp; Meta Settings</h3>

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-muted block mb-1">
                        Google Search Console Verification Code (or full meta tag)
                      </label>
                      <input
                        value={seoDraft.googleSiteVerification}
                        onChange={(e) => setSeoDraft({ ...seoDraft, googleSiteVerification: e.target.value })}
                        placeholder='e.g. abc123XYZ or <meta name="google-site-verification" content="...">'
                        className="w-full px-3.5 py-2.5 rounded-xl bg-bg/95 border border-accent2/40 text-xs outline-none focus:border-accent2 font-mono"
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] uppercase tracking-wider text-muted block mb-1">Live Site URL (Canonical)</label>
                        <input
                          value={seoDraft.siteUrl}
                          onChange={(e) => setSeoDraft({ ...seoDraft, siteUrl: e.target.value })}
                          placeholder="https://yoursite.netlify.app"
                          className="w-full px-3.5 py-2 rounded-xl bg-bg/95 border border-white/10 text-xs outline-none focus:border-accent2"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] uppercase tracking-wider text-muted block mb-1">Robots Indexing</label>
                        <select
                          value={seoDraft.robots}
                          onChange={(e) => setSeoDraft({ ...seoDraft, robots: e.target.value as 'index, follow' | 'noindex, nofollow' })}
                          className="w-full px-3.5 py-2 rounded-xl bg-bg/95 border border-white/10 text-xs outline-none focus:border-accent2"
                        >
                          <option value="index, follow">index, follow (Public on Google)</option>
                          <option value="noindex, nofollow">noindex, nofollow (Hide)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-muted block mb-1">SEO Title (&lt;title&gt;)</label>
                      <input
                        value={seoDraft.seoTitle}
                        onChange={(e) => setSeoDraft({ ...seoDraft, seoTitle: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl bg-bg/95 border border-white/10 text-xs outline-none focus:border-accent2"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-muted block mb-1">Meta Description</label>
                      <textarea
                        rows={2}
                        value={seoDraft.metaDescription}
                        onChange={(e) => setSeoDraft({ ...seoDraft, metaDescription: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl bg-bg/95 border border-white/10 text-xs outline-none focus:border-accent2"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-muted block mb-1">Meta Keywords (comma separated)</label>
                      <textarea
                        rows={2}
                        value={seoDraft.metaKeywords}
                        onChange={(e) => setSeoDraft({ ...seoDraft, metaKeywords: e.target.value })}
                        placeholder="Web Developer, 2D Animation, 3D Animation, Motion Graphics..."
                        className="w-full px-3.5 py-2 rounded-xl bg-bg/95 border border-white/10 text-xs outline-none focus:border-accent2"
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] uppercase tracking-wider text-muted block mb-1">OG Social Share Image URL</label>
                        <input
                          value={seoDraft.ogImage}
                          onChange={(e) => setSeoDraft({ ...seoDraft, ogImage: e.target.value })}
                          placeholder="/assets/profile.jpg or https://..."
                          className="w-full px-3.5 py-2 rounded-xl bg-bg/95 border border-white/10 text-xs outline-none focus:border-accent2"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] uppercase tracking-wider text-muted block mb-1">GA4 Measurement ID (Optional)</label>
                        <input
                          value={seoDraft.gaMeasurementId}
                          onChange={(e) => setSeoDraft({ ...seoDraft, gaMeasurementId: e.target.value })}
                          placeholder="G-XXXXXXXXXX"
                          className="w-full px-3.5 py-2 rounded-xl bg-bg/95 border border-white/10 text-xs outline-none focus:border-accent2 font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-muted block mb-1">Extra Head Verification Tags (Bing / Pinterest / Custom)</label>
                      <textarea
                        rows={2}
                        value={seoDraft.customHeadMeta}
                        onChange={(e) => setSeoDraft({ ...seoDraft, customHeadMeta: e.target.value })}
                        placeholder='<meta name="msvalidate.01" content="..." />'
                        className="w-full px-3.5 py-2 rounded-xl bg-bg/95 border border-white/10 text-[11px] font-mono outline-none focus:border-accent2"
                      />
                    </div>

                    <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-accent to-accent2">
                      Save SEO Settings
                    </button>
                  </form>

                  <div className="space-y-4">
                    <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                      <h4 className="font-display font-bold text-sm">Ready-to-Use Verification Meta Tag</h4>
                      <p className="text-[11px] text-muted leading-relaxed">
                        For <strong>100% reliable Google Search Console verification</strong>, paste this tag inside <code className="text-white/90">index.html</code> &lt;head&gt; (or upload the verification HTML file below into <code className="text-white/90">public/</code>).
                      </p>
                      <pre className="p-3 rounded-xl bg-black/70 border border-white/10 text-[10px] font-mono text-sky-200 overflow-x-auto">
{`<meta name="google-site-verification" content="${extractGscToken(seoDraft.googleSiteVerification) || 'YOUR_CODE'}" />`}
                      </pre>
                      <button
                        type="button"
                        onClick={() => {
                          const tag = `<meta name="google-site-verification" content="${extractGscToken(seoDraft.googleSiteVerification) || 'YOUR_CODE'}" />`;
                          navigator.clipboard.writeText(tag).catch(() => {});
                          notify('Meta tag copied!');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-white/15 bg-white/5 hover:bg-white/10 transition"
                      >
                        <Copy size={12} /> Copy Meta Tag
                      </button>
                    </div>

                    <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
                      <h4 className="font-display font-bold text-sm">One-Click SEO Files for Netlify</h4>
                      <button
                        type="button"
                        onClick={() => {
                          const url = (seoDraft.siteUrl || 'https://YOUR-DOMAIN.netlify.app').replace(/\/$/, '');
                          downloadText(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${url}/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`, 'sitemap.xml', 'application/xml');
                          notify('sitemap.xml downloaded!');
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold border border-white/15 bg-white/5 hover:border-accent2 transition"
                      >
                        <Download size={13} /> Download sitemap.xml
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const url = (seoDraft.siteUrl || 'https://YOUR-DOMAIN.netlify.app').replace(/\/$/, '');
                          downloadText(`User-agent: *
Allow: /

Sitemap: ${url}/sitemap.xml
`, 'robots.txt', 'text/plain');
                          notify('robots.txt downloaded!');
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold border border-white/15 bg-white/5 hover:border-accent2 transition"
                      >
                        <Download size={13} /> Download robots.txt
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const raw = extractGscToken(seoDraft.googleSiteVerification);
                          if (!raw) { notify('Enter your Google verification code first!'); return; }
                          const clean = raw.replace(/^google/i, '').replace(/\.html$/i, '');
                          downloadText(`google-site-verification: google${clean}.html`, `google${clean}.html`, 'text/html');
                          notify(`google${clean}.html downloaded!`);
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-accent to-accent2"
                      >
                        <Download size={13} /> Download Google HTML Verification File
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* SYNC & SETTINGS */}
              {tab === 'settings' && (
                <div className="grid md:grid-cols-2 gap-5">
                  <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
                    <h3 className="font-display font-bold text-sm">Publish Live for Everyone on Netlify</h3>
                    <p className="text-xs text-muted leading-relaxed">
                      Changes save instantly in your browser. To make every newly added project, YouTube/Facebook video, and photo visible to <strong>all visitors on Netlify</strong>: click <strong>Export content.json</strong>, place it at <code className="text-white/90">public/data/content.json</code>, and redeploy.
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        onClick={() => {
                          downloadJson(content, 'content.json');
                          notify('content.json downloaded!');
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-accent to-accent2"
                      >
                        <Download size={14} /> Export content.json
                      </button>
                      <input
                        ref={importFileRef}
                        type="file"
                        accept="application/json"
                        className="hidden"
                        onChange={(e) => handleImportJson(e.target.files?.[0])}
                      />
                      <button
                        onClick={() => importFileRef.current?.click()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-white/15 bg-white/5 hover:bg-white/10 transition"
                      >
                        <Upload size={14} /> Import JSON
                      </button>
                    </div>
                  </div>
                  <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
                    <h3 className="font-display font-bold text-sm">Security &amp; Reset</h3>
                    <form onSubmit={handleChangePassword} className="flex gap-2">
                      <input
                        type="password"
                        value={newPass}
                        onChange={(e) => setNewPass(e.target.value)}
                        placeholder="New password (min 4 chars)"
                        className="flex-1 px-3.5 py-2 rounded-xl bg-bg/95 border border-white/10 text-sm outline-none focus:border-accent2"
                      />
                      <button type="submit" className="px-4 py-2 rounded-xl text-xs font-semibold border border-accent2/50 bg-accent/20 hover:bg-accent transition">
                        Update
                      </button>
                    </form>
                    <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                      <span className="text-xs text-muted">Restore original portfolio data</span>
                      <button
                        onClick={() => {
                          onUpdate(getDefaultContent());
                          notify('Reset to defaults!');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-rose-500/40 text-rose-300 hover:bg-rose-500/15 transition"
                      >
                        <RotateCcw size={13} /> Reset Defaults
                      </button>
                    </div>
                  </div>
                  <div className="md:col-span-2 p-4 rounded-2xl bg-accent/10 border border-accent2/25 text-xs text-zinc-300 flex flex-wrap items-center justify-between gap-2">
                    <span>Direct shortcut: Open your site with <code className="text-white">#admin</code> to jump right into this panel.</span>
                    <a href="#work" onClick={onClose} className="inline-flex items-center gap-1 text-accent2 font-semibold hover:underline">
                      View Portfolio <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
