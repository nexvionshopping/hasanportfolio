import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight, Code2, Film, Layers, Sparkles, ExternalLink,
  Menu, X, Mail, ArrowUp, Lock, Search, Plus, RotateCw, Maximize2, ShoppingBag
} from 'lucide-react';
import { SITE_DATA } from './data/siteData';
import { SignaturePreloader } from './components/SignaturePreloader';
import { FloatingIdCard } from './components/FloatingIdCard';
import { AdminPanel } from './components/AdminPanel';
import { ProjectCard } from './components/ProjectCard';
import { NexvionAiAgent } from './components/NexvionAiAgent';
import { WeatherAtmosphere } from './components/WeatherAtmosphere';
import {
  DynamicContent,
  PortfolioItem,
  SECTION_META,
  STORAGE_KEY,
  loadLocalContent,
  saveLocalContent,
  getDefaultContent,
} from './utils/storage';
import { parseVideoUrl } from './utils/videoEmbed';

const WhatsAppLogo = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="#25D366" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const FacebookLogo = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

export default function App() {
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [content, setContent] = useState<DynamicContent>(() => loadLocalContent());
  const [searchQuery, setSearchQuery] = useState('');
  const [lightboxItem, setLightboxItem] = useState<PortfolioItem | null>(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [nexvionLiveInline, setNexvionLiveInline] = useState(false);
  const [nexvionModalOpen, setNexvionModalOpen] = useState(false);
  const [nexvionFrameKey, setNexvionFrameKey] = useState(0);
  const [photoFilter, setPhotoFilter] = useState('All');
  const [photoLightbox, setPhotoLightbox] = useState<{ title: string; category: string; imageUrl: string; createdAt: string } | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === '#admin') setAdminOpen(true);
    };
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(h > 0 ? (window.scrollY / h) * 100 : 0);
    };
    checkHash();
    onScroll();
    window.addEventListener('hashchange', checkHash);
    window.addEventListener('scroll', onScroll, { passive: true });

    if (!localStorage.getItem(STORAGE_KEY)) {
      fetch('/data/content.json')
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && typeof data === 'object') {
            const defaults = getDefaultContent();
            setContent({
              profileImage: data.profileImage || defaults.profileImage,
              nexvionLogo: data.nexvionLogo || defaults.nexvionLogo,
              projects: Array.isArray(data.projects) ? data.projects : defaults.projects,
              gallery: Array.isArray(data.gallery) ? data.gallery : defaults.gallery,
              seo: { ...defaults.seo, ...(data.seo || {}) },
            });
          }
        })
        .catch(() => {});
    }

    return () => {
      window.removeEventListener('hashchange', checkHash);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  
  // Sync SEO meta tags & Google Search Console verification from Admin Panel
  useEffect(() => {
    const seo = content.seo;
    if (!seo) return;
    if (seo.seoTitle) document.title = seo.seoTitle;
    const setMeta = (name: string, val: string, isProp = false) => {
      if (!val) return;
      const attr = isProp ? 'property' : 'name';
      let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', val);
    };
    setMeta('description', seo.metaDescription);
    setMeta('keywords', seo.metaKeywords);
    setMeta('robots', seo.robots);
    setMeta('og:title', seo.seoTitle, true);
    setMeta('og:description', seo.metaDescription, true);
    setMeta('og:image', seo.ogImage, true);
    if (seo.googleSiteVerification) {
      const m = seo.googleSiteVerification.match(/content=["']([^"']+)["']/i);
      const token = m ? m[1] : seo.googleSiteVerification.trim();
      setMeta('google-site-verification', token);
    }
    if (seo.siteUrl) {
      let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', seo.siteUrl);
    }
  }, [content.seo]);

  const handleUpdateContent = (next: DynamicContent) => {
    setContent(next);
    saveLocalContent(next);
  };

  const q = searchQuery.trim().toLowerCase();
  const expertiseIcons = [Code2, Sparkles, Layers, Film];

  return (
    <div className="min-h-screen bg-bg text-white relative">
      {/* Top Crimson Scroll Progress Hairline */}
      <div
        className="fixed top-0 left-0 h-[3px] bg-gradient-to-r from-accent to-accent2 z-[120] transition-[width] duration-100"
        style={{ width: `${scrollPct}%` }}
      />

      {/* Ambient Option 1 Crimson Glass Orbs */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-28 -right-20 w-[520px] h-[520px] rounded-full bg-accent2/30 blur-[120px]" />
        <div className="absolute top-[38%] -left-32 w-[440px] h-[440px] rounded-full bg-accent/25 blur-[120px]" />
        <div className="absolute bottom-[6%] -right-28 w-[460px] h-[460px] rounded-full bg-accent2/20 blur-[120px]" />
      </div>

      <SignaturePreloader visible={loading} onComplete={() => setLoading(false)} />

      {/* Admin Panel Modal */}
      <AdminPanel
        isOpen={adminOpen}
        onClose={() => {
          setAdminOpen(false);
          if (window.location.hash === '#admin') {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          }
        }}
        content={content}
        onUpdate={handleUpdateContent}
      />

      {/* Theater Lightbox Modal */}
      {lightboxItem && (() => {
        const parsed = parseVideoUrl(lightboxItem.videoUrl, true);
        const poster = lightboxItem.thumbnail || parsed.autoThumbnail;
        return (
          <div
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-lg flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl rounded-3xl glass-panel border border-white/15 overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-accent2 font-bold">
                    {SECTION_META.find((s) => s.id === lightboxItem.section)?.label}
                  </span>
                  <h3 className="font-display font-bold text-lg leading-tight">{lightboxItem.title}</h3>
                </div>
                <button
                  onClick={() => setLightboxItem(null)}
                  className="p-2 rounded-full border border-white/15 hover:bg-accent/40 transition"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="aspect-video bg-black">
                {parsed.type === 'mp4' && (
                  <video src={parsed.embedUrl} poster={poster} controls autoPlay playsInline className="w-full h-full object-contain" />
                )}
                {(parsed.type === 'youtube' || parsed.type === 'facebook') && (
                  <iframe
                    src={parsed.embedUrl.replace('mute=1', 'mute=0').replace('mute=true', 'mute=false')}
                    title={lightboxItem.title}
                    className="w-full h-full border-0"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                )}
                {parsed.type === 'none' && poster && (
                  <img src={poster} alt={lightboxItem.title} className="w-full h-full object-contain" />
                )}
              </div>
              <div className="p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="max-w-xl">
                  <p className="text-sm text-zinc-300 leading-relaxed">{lightboxItem.description}</p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {lightboxItem.tags.map((t) => (
                      <span key={t} className="px-2.5 py-0.5 rounded-lg bg-white/5 border border-white/10 text-xs">{t}</span>
                    ))}
                  </div>
                </div>
                {lightboxItem.liveUrl && (
                  <a
                    href={lightboxItem.liveUrl}
                    target={lightboxItem.liveUrl.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-gradient-to-r from-accent to-accent2"
                  >
                    Open Project <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Header */}
      <header className="fixed top-4 inset-x-0 z-50 px-4">
        <div className="max-w-6xl mx-auto px-5 h-14 rounded-full glass-nav flex items-center justify-between">
          <a href="#hero" className="font-display font-bold tracking-wider flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-accent2 shadow-[0_0_12px_#EF233C]" />
            {SITE_DATA.personal.shortBrand}
          </a>
          <nav className="hidden lg:flex items-center gap-5 text-xs font-medium text-muted">
            <a href="#about" className="hover:text-white transition">About</a>
            <a href="#website" className="hover:text-white transition">Websites</a>
            <a href="#uiux" className="hover:text-white transition">UI/UX</a>
            <a href="#2d" className="hover:text-white transition">2D</a>
            <a href="#3d" className="hover:text-white transition">3D</a>
            <a href="#motion" className="hover:text-white transition">Motion</a>
            <a href="#photos" className="hover:text-white transition">Photos</a>
            <a href="#nexvion" className="hover:text-white transition">Nexvion</a>
            <a href="#contact" className="hover:text-white transition">Contact</a>
          </nav>
          <div className="hidden md:flex items-center gap-2">
            <a href={SITE_DATA.contact.whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-accent to-accent2 hover:opacity-90 transition">
              <WhatsAppLogo size={15} /> WhatsApp
            </a>
          </div>
          <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden p-2 rounded-xl border border-white/10" aria-label="Menu">
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
        {menuOpen && (
          <div className="lg:hidden px-5 py-4 flex flex-col gap-3 rounded-2xl mt-2 glass-panel">
            {[
              ['About', '#about'],
              ['Websites', '#website'],
              ['UI/UX', '#uiux'],
              ['2D Animation', '#2d'],
              ['3D Animation', '#3d'],
              ['Motion Graphics', '#motion'],
              ['Personal Photos', '#photos'],
              ['Nexvion Shopping', '#nexvion'],
              ['Contact', '#contact'],
            ].map(([label, href]) => (
              <a key={label} href={href} onClick={() => setMenuOpen(false)} className="py-1 text-white/90 text-sm">{label}</a>
            ))}
          </div>
        )}
      </header>

      {/* Hero */}
      <section id="hero" className="relative pt-32 pb-20 px-5 overflow-hidden">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-muted mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> {SITE_DATA.personal.location}
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.04] tracking-tight mb-4">
              {SITE_DATA.personal.name.toUpperCase()}
            </h1>
            <p className="text-accent2 font-medium text-lg mb-3">{SITE_DATA.personal.role}</p>
            <p className="text-muted text-base max-w-lg mb-8">&ldquo;{SITE_DATA.personal.tagline}&rdquo;</p>
            <div className="flex flex-wrap gap-3">
              <a href="#work" className="px-6 py-3 rounded-full font-semibold bg-gradient-to-r from-accent to-accent2 shadow-lg shadow-accent/30 hover:-translate-y-0.5 transition">Explore All Work</a>
              <a href="#contact" className="px-6 py-3 rounded-full font-semibold border border-white/15 bg-white/5 hover:bg-white/10 transition">Let&apos;s Connect</a>
            </div>
          </motion.div>
          <div className="flex justify-center">
            <FloatingIdCard
              name="Ahmed Al Hasan"
              subtitle="Web Developer • 2D/3D Animator"
              photoSrc={content.profileImage}
              badgeText="SYL • BD"
            />
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-24 px-5 bg-bg2/40 border-y border-white/5 relative z-10">
        <div className="max-w-6xl mx-auto grid md:grid-cols-[320px_1fr] gap-12 items-center">
          <div className="rounded-3xl overflow-hidden border border-white/10 aspect-[4/5] bg-bg2">
            <img src={content.profileImage} alt={SITE_DATA.personal.name} className="w-full h-full object-cover object-top" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-accent2 font-semibold mb-3">About Me</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-6">Blending code, motion, and digital storytelling.</h2>
            <div className="space-y-4 text-zinc-300 leading-relaxed mb-8">
              {SITE_DATA.personal.bio.map((line, i) => <p key={i}>{line}</p>)}
            </div>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-2xl glass-panel">
                <p className="font-semibold text-white mb-1">Education</p>
                <p className="text-muted">{SITE_DATA.personal.education.college} ({SITE_DATA.personal.education.batch})</p>
                <p className="text-muted text-xs mt-1">{SITE_DATA.personal.education.school}</p>
              </div>
              <div className="p-4 rounded-2xl glass-panel">
                <p className="font-semibold text-white mb-1">Location</p>
                <p className="text-muted">{SITE_DATA.personal.location}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Expertise */}
      <section id="expertise" className="py-24 px-5 relative z-10">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs uppercase tracking-[0.22em] text-accent2 font-semibold mb-3">My Expertise</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-10">Disciplines I craft with.</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SITE_DATA.expertise.map((cat, idx) => {
              const Icon = expertiseIcons[idx % expertiseIcons.length];
              return (
                <div key={cat.title} className="p-6 rounded-2xl glass-panel hover:border-accent2/40 transition">
                  <div className="w-11 h-11 rounded-xl bg-accent/15 border border-accent2/30 flex items-center justify-center text-accent2 mb-4"><Icon size={20} /></div>
                  <h3 className="font-display font-bold text-lg mb-3">{cat.title}</h3>
                  <ul className="space-y-2 text-sm text-muted">
                    {cat.items.map((item) => <li key={item}>• {item}</li>)}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quick Jump & Live Search Bar across ALL 5 sections */}
      <section id="work" className="pt-12 pb-6 px-5 relative z-10">
        <div className="max-w-6xl mx-auto p-5 rounded-3xl glass-panel flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {SECTION_META.map((sec) => {
              const count = content.projects.filter((p) => p.section === sec.id).length;
              return (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-white/15 bg-white/5 hover:bg-accent/25 hover:border-accent2/50 transition"
                >
                  {sec.label}
                  <span className="px-1.5 py-0.5 rounded-full bg-white/10 text-[10px]">{count}</span>
                </a>
              );
            })}
          </div>
          <div className="relative w-full md:w-72">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects or tools..."
              className="w-full pl-9 pr-4 py-2 rounded-full bg-bg/80 border border-white/15 text-xs outline-none focus:border-accent2"
            />
          </div>
        </div>
      </section>

      {/* 5 SEPARATE CRYSTAL-CLEAR DISCIPLINE SECTIONS */}
      {SECTION_META.map((sec, idx) => {
        const items = content.projects.filter((p) => {
          if (p.section !== sec.id) return false;
          if (!q) return true;
          return (
            p.title.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            p.tags.some((t) => t.toLowerCase().includes(q))
          );
        });

        return (
          <section
            key={sec.id}
            id={sec.id}
            className={`py-20 px-5 relative z-10 ${idx % 2 === 1 ? 'bg-bg2/35 border-y border-white/5' : ''}`}
          >
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-accent2 font-semibold mb-2">{sec.eyebrow}</p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold">{sec.title}</h2>
                  <p className="text-muted text-sm mt-2 max-w-xl">{sec.subtitle}</p>
                </div>
                <button
                  onClick={() => setAdminOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-white/15 bg-white/5 hover:border-accent2/60 transition"
                >
                  <Plus size={13} /> Add {sec.label}
                </button>
              </div>

              {items.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {items.map((item) => (
                    <ProjectCard key={item.id} item={item} onOpenLightbox={setLightboxItem} />
                  ))}
                </div>
              ) : (
                <div className="p-8 rounded-2xl glass-panel border-dashed border-white/20 text-center">
                  <p className="text-sm text-muted mb-3">
                    {q
                      ? `No ${sec.label} projects matched "${searchQuery}".`
                      : `No ${sec.label} projects uploaded yet. Paste a YouTube / Facebook link or upload a thumbnail from the Admin Panel!`}
                  </p>
                  {!q && (
                    <button
                      onClick={() => setAdminOpen(true)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold bg-gradient-to-r from-accent to-accent2"
                    >
                      <Plus size={13} /> Upload to {sec.label}
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>
        );
      })}

      {/* Dedicated Personal Photo & Photography Gallery */}
      <section id="photos" className="py-24 px-5 bg-bg2/30 border-y border-white/5 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-accent2 font-semibold mb-2">Personal Photography</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold">My Personal Photos &amp; Captures</h2>
              <p className="text-muted text-sm mt-2 max-w-xl">
                Portraits and moments captured by me — upload new photos anytime from the Admin Panel.
              </p>
            </div>
            <button
              onClick={() => setAdminOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-accent to-accent2 shadow-lg shadow-accent/20 hover:opacity-95 transition"
            >
              <Plus size={13} /> Upload Photo
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            {['All', ...Array.from(new Set(content.gallery.map((g) => g.category)))].map((cat) => (
              <button
                key={cat}
                onClick={() => setPhotoFilter(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition ${
                  photoFilter === cat
                    ? 'bg-gradient-to-r from-accent to-accent2 border-transparent text-white'
                    : 'border-white/15 bg-white/5 text-muted hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {content.gallery.filter((g) => photoFilter === 'All' || g.category === photoFilter).length > 0 ? (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {content.gallery
                .filter((g) => photoFilter === 'All' || g.category === photoFilter)
                .map((g) => (
                  <figure
                    key={g.id}
                    onClick={() => setPhotoLightbox(g)}
                    className="group cursor-pointer rounded-2xl overflow-hidden glass-panel flex flex-col hover:border-accent2/50 transition"
                  >
                    <div className="aspect-[4/5] bg-black/50 overflow-hidden">
                      <img
                        src={g.imageUrl}
                        alt={g.title}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-500"
                      />
                    </div>
                    <figcaption className="p-3.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate">{g.title}</p>
                        <p className="text-[11px] text-accent2">{g.category}</p>
                      </div>
                      <span className="text-[10px] text-muted shrink-0">{g.createdAt}</span>
                    </figcaption>
                  </figure>
                ))}
            </div>
          ) : (
            <div className="p-10 rounded-2xl glass-panel border-dashed border-white/20 text-center">
              <p className="text-sm text-muted mb-3">No photos uploaded in this category yet.</p>
              <button
                onClick={() => setAdminOpen(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold bg-gradient-to-r from-accent to-accent2"
              >
                <Plus size={13} /> Upload from Admin Panel
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Photo Lightbox */}
      {photoLightbox && (
        <div
          onClick={() => setPhotoLightbox(null)}
          className="fixed inset-0 z-[116] bg-black/90 backdrop-blur-lg flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full rounded-3xl glass-panel border border-white/15 overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/10">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-accent2 font-bold">{photoLightbox.category}</p>
                <h3 className="font-display font-bold text-base">{photoLightbox.title}</h3>
              </div>
              <button
                onClick={() => setPhotoLightbox(null)}
                className="p-1.5 rounded-full border border-white/15 hover:bg-accent/40"
                aria-label="Close photo"
              >
                <X size={16} />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[75vh] overflow-hidden">
              <img src={photoLightbox.imageUrl} alt={photoLightbox.title} className="max-h-[75vh] w-auto object-contain" />
            </div>
          </div>
        </div>
      )}

      {/* MY BUSINESS — NEXVION SHOPPING */}
      <section id="nexvion" className="py-24 px-5 bg-bg2/40 border-y border-white/5 relative z-10">
        <div className="max-w-6xl mx-auto p-8 sm:p-12 rounded-3xl border border-accent2/30 bg-gradient-to-br from-bg2 to-accent/10 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-accent2 font-semibold mb-4">MY BUSINESS — NEXVION SHOPPING</p>
            <button
              type="button"
              onClick={() => setNexvionModalOpen(true)}
              className="inline-flex items-center px-5 py-3 rounded-2xl bg-white mb-6 shadow-xl hover:scale-[1.02] transition cursor-pointer"
              title="Open Live Store"
            >
              <img src={content.nexvionLogo} alt="Nexvion Shopping Official Logo" className="h-14 w-auto object-contain" />
            </button>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-2">{SITE_DATA.nexvion.name}</h2>
            <p className="text-accent2 font-semibold mb-4">&ldquo;{SITE_DATA.nexvion.tagline}&rdquo;</p>
            <p className="text-zinc-300 mb-5 leading-relaxed">{SITE_DATA.nexvion.description}</p>
            <div className="flex flex-wrap gap-2 mb-7">
              {SITE_DATA.nexvion.categories.map((cat) => (
                <span key={cat} className="px-3 py-1 rounded-full bg-white/5 border border-white/15 text-xs">{cat}</span>
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setNexvionModalOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold bg-gradient-to-r from-accent to-accent2 shadow-lg shadow-accent/25 hover:opacity-95 transition"
              >
                <ShoppingBag size={16} /> Live Store View &amp; Order
              </button>
              <a href={SITE_DATA.nexvion.websiteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-5 py-3 rounded-full font-semibold border border-white/15 bg-white/5 hover:bg-white/10 transition">
                Open New Tab <ArrowUpRight size={15} />
              </a>
              <a href={SITE_DATA.nexvion.facebookUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-5 py-3 rounded-full font-semibold border border-white/15 bg-white/5 hover:bg-white/10 transition">
                <FacebookLogo size={17} /> Facebook Page
              </a>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#0b0c12] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/10 bg-[#0d0f16]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 shrink-0" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80 shrink-0" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80 shrink-0" />
                <span className="ml-2 text-xs text-muted truncate">{SITE_DATA.nexvion.websiteUrl}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setNexvionLiveInline((v) => !v)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition ${
                    nexvionLiveInline
                      ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                      : 'bg-accent/20 border-accent2/40 text-white hover:bg-accent'
                  }`}
                >
                  {nexvionLiveInline ? 'Outro Reel' : 'Live Site'}
                </button>
                <button
                  type="button"
                  onClick={() => setNexvionModalOpen(true)}
                  className="p-1.5 rounded-full border border-white/15 hover:border-accent2 text-white/80 hover:text-white transition"
                  title="Expand Full Store"
                >
                  <Maximize2 size={12} />
                </button>
              </div>
            </div>

            {nexvionLiveInline ? (
              <div className="relative bg-white">
                <iframe
                  key={`inline-${nexvionFrameKey}`}
                  src={SITE_DATA.nexvion.websiteUrl}
                  title="Nexvion Shopping Live Store"
                  className="w-full h-[380px] border-0"
                  sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
                />
                <div className="px-3 py-2 bg-[#0d0f16] border-t border-white/10 flex items-center justify-between text-[10px] text-muted">
                  <span>Browse &amp; order live — if blocked, open in new tab.</span>
                  <a href={SITE_DATA.nexvion.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-accent2 font-semibold hover:underline">
                    Open Store ↗
                  </a>
                </div>
              </div>
            ) : (
              <div className="relative cursor-pointer group" onClick={() => setNexvionLiveInline(true)}>
                <video
                  src="/videos/nexvion-outro-fast-reel.mp4"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="w-full h-[340px] bg-black object-contain"
                />
                <div className="absolute inset-0 bg-black/35 group-hover:bg-black/50 flex flex-col items-center justify-center transition">
                  <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-gradient-to-r from-accent to-accent2 shadow-xl">
                    <ShoppingBag size={14} /> Click to Load Live Nexvion Store
                  </span>
                  <span className="text-[11px] text-white/80 mt-2">Browse products &amp; checkout right here</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Full-Screen Live Nexvion Store Modal */}
      {nexvionModalOpen && (
        <div
          onClick={() => setNexvionModalOpen(false)}
          className="fixed inset-0 z-[115] bg-black/85 backdrop-blur-lg flex items-center justify-center p-2 sm:p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl h-[90vh] rounded-3xl glass-panel border border-white/15 overflow-hidden flex flex-col shadow-2xl"
          >
            <div className="px-4 py-3 border-b border-white/10 bg-[#0b0d13] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <img src={content.nexvionLogo} alt="Nexvion" className="h-7 w-auto bg-white rounded px-1.5 py-0.5 object-contain" />
                <div className="min-w-0">
                  <p className="font-display font-bold text-sm leading-tight">Nexvion Shopping — Live Store</p>
                  <p className="text-[10px] text-muted truncate">{SITE_DATA.nexvion.websiteUrl}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setNexvionFrameKey((k) => k + 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs border border-white/15 hover:bg-white/10 transition"
                  title="Reload store"
                >
                  <RotateCw size={12} /> Reload
                </button>
                <a
                  href={SITE_DATA.nexvion.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-accent to-accent2"
                >
                  Open Full Checkout <ExternalLink size={12} />
                </a>
                <button
                  type="button"
                  onClick={() => setNexvionModalOpen(false)}
                  className="p-1.5 rounded-full border border-white/15 hover:bg-accent/40 transition"
                  aria-label="Close Live Store"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <iframe
              key={`modal-${nexvionFrameKey}`}
              src={SITE_DATA.nexvion.websiteUrl}
              title="Nexvion Shopping Full Live Store"
              className="flex-1 w-full bg-white border-0"
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
            />
            <div className="px-4 py-2 bg-[#0b0d13] border-t border-white/10 text-[11px] text-muted flex flex-wrap items-center justify-between gap-2">
              <span>If any page or payment step doesn&apos;t load inside the frame due to browser security, click Open Full Checkout.</span>
              <a href={SITE_DATA.nexvion.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-accent2 font-semibold hover:underline">
                Open in Browser Tab ↗
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Services & Process */}
      <section id="services" className="py-24 px-5 relative z-10">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs uppercase tracking-[0.22em] text-accent2 font-semibold mb-3">Services</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-10">What I Can Build For You</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-20">
            {SITE_DATA.services.map((s) => (
              <div key={s.title} className="p-6 rounded-2xl glass-panel">
                <h3 className="font-display font-bold text-lg mb-2">{s.title}</h3>
                <p className="text-muted text-sm">{s.description}</p>
              </div>
            ))}
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-bold mb-8">Creative Process</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {SITE_DATA.process.map((step) => (
              <div key={step.num} className="p-5 rounded-2xl glass-panel">
                <p className="font-display text-3xl font-bold text-accent2 mb-2">{step.num}</p>
                <p className="font-display font-semibold tracking-wider mb-1">{step.title}</p>
                <p className="text-xs text-muted">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT ME */}
      <section id="contact" className="py-24 px-5 bg-bg2/40 border-t border-white/5 relative z-10">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 items-start">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-accent2 font-semibold mb-3">CONTACT ME</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">Have an Idea? Let&apos;s Build Something Amazing Together.</h2>
            <p className="text-muted text-sm mb-7">Connect directly through any of my official verified channels below:</p>
            <div className="flex flex-col gap-3">
              <a href={SITE_DATA.contact.emailHref} className="flex items-center justify-between px-5 py-4 rounded-2xl glass-panel hover:border-accent2 transition">
                <span className="flex items-center gap-3 font-semibold"><Mail size={18} className="text-accent2" /> Email Me</span>
                <span className="text-sm text-muted">{SITE_DATA.contact.email}</span>
              </a>
              <a href={SITE_DATA.contact.whatsappHref} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between px-5 py-4 rounded-2xl bg-gradient-to-r from-accent/25 to-bg2 border border-accent2/40 hover:border-accent2 transition">
                <span className="flex items-center gap-3 font-semibold"><WhatsAppLogo size={19} /> {SITE_DATA.contact.whatsappLabel}</span>
                <span className="text-sm text-white/80">{SITE_DATA.contact.whatsappNumber}</span>
              </a>
              <a href={SITE_DATA.contact.facebookProfileHref} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between px-5 py-4 rounded-2xl glass-panel hover:border-accent2 transition">
                <span className="flex items-center gap-3 font-semibold"><FacebookLogo size={19} /> Personal Facebook</span>
                <span className="text-sm text-muted flex items-center gap-1">Open Profile <ExternalLink size={13} /></span>
              </a>
            </div>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              if (SITE_DATA.contact.formEndpoint) {
                try {
                  await fetch(SITE_DATA.contact.formEndpoint, {
                    method: 'POST',
                    body: new FormData(form),
                    headers: { Accept: 'application/json' },
                  });
                } catch {}
              }
              setSent(true);
              form.reset();
            }}
            className="p-6 rounded-2xl glass-panel space-y-4"
          >
            <input required name="name" placeholder="Your Name" className="w-full px-4 py-3 rounded-xl bg-bg border border-white/10 outline-none focus:border-accent2" />
            <input required name="email" type="email" placeholder="Email Address" className="w-full px-4 py-3 rounded-xl bg-bg border border-white/10 outline-none focus:border-accent2" />
            <textarea required rows={4} name="message" placeholder="Tell me about your idea..." className="w-full px-4 py-3 rounded-xl bg-bg border border-white/10 outline-none focus:border-accent2" />
            <button type="submit" className="w-full py-3 rounded-full font-semibold bg-gradient-to-r from-accent to-accent2">Send Message</button>
            {sent && <p className="text-sm text-emerald-400">Thanks for reaching out! Connect Formspree in siteData.ts to receive live submissions.</p>}
          </form>
        </div>
      </section>

      <footer className="py-8 px-5 border-t border-white/10 relative z-10">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-sm text-muted">
          <span>&copy; 2026 {SITE_DATA.personal.name}. All rights reserved.</span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setAdminOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/15 text-xs text-white/80 hover:text-white hover:border-accent2 transition"
              title="Open Admin Panel"
            >
              <Lock size={12} /> Admin
            </button>
            <button onClick={() => { window.scrollTo({ top: 0 }); setLoading(true); }} className="px-4 py-1.5 rounded-full border border-white/15 text-white hover:bg-white/10 transition">Replay Signature Intro</button>
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="p-2 rounded-full border border-white/15 text-white hover:bg-accent transition" aria-label="Back to top"><ArrowUp size={15} /></button>
          </div>
        </div>
      </footer>
          {/* NEXVION AI AGENT 3.0 Floating Studio */}
      <NexvionAiAgent />
      <WeatherAtmosphere active={!loading} />
    </div>
  );
}
