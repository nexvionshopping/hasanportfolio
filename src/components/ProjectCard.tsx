import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Maximize2, Volume2, VolumeX, PlayCircle, Sparkles } from 'lucide-react';
import { PortfolioItem } from '../utils/storage';
import { parseVideoUrl } from '../utils/videoEmbed';

interface ProjectCardProps {
  item: PortfolioItem;
  onOpenLightbox: (item: PortfolioItem) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ item, onOpenLightbox }) => {
  const cardRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [muted, setMuted] = useState(true);

  const shouldAutoplay = item.autoplay !== false;
  const parsed = parseVideoUrl(item.videoUrl, shouldAutoplay);
  const poster = item.thumbnail || parsed.autoThumbnail;

  useEffect(() => {
    const el = cardRef.current;
    if (!el || parsed.type === 'none') return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setInView(entry.isIntersecting);
          if (videoRef.current && shouldAutoplay) {
            if (entry.isIntersecting) {
              videoRef.current.play().catch(() => {});
            } else {
              videoRef.current.pause();
            }
          }
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [parsed.type, shouldAutoplay]);

  return (
    <article
      ref={cardRef}
      className="group rounded-2xl glass-panel overflow-hidden flex flex-col hover:border-accent2/50 transition duration-300"
    >
      {/* Media Stage */}
      <div
        onClick={() => onOpenLightbox(item)}
        className="relative aspect-video bg-[#050608] overflow-hidden cursor-pointer"
      >
        {parsed.type === 'mp4' && (
          <video
            ref={videoRef}
            src={parsed.embedUrl}
            poster={poster}
            autoPlay={shouldAutoplay}
            muted={muted}
            loop
            playsInline
            preload="metadata"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
          />
        )}

        {(parsed.type === 'youtube' || parsed.type === 'facebook') && (
          <>
            {inView || shouldAutoplay ? (
              <iframe
                src={parsed.embedUrl}
                title={item.title}
                className="w-full h-full border-0"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              poster && <img src={poster} alt={item.title} className="w-full h-full object-cover" />
            )}
          </>
        )}

        {parsed.type === 'none' && poster && (
          <img
            src={poster}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
        )}

        {parsed.type === 'none' && !poster && (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-accent/15 to-bg2 text-muted text-xs">
            <PlayCircle size={28} className="text-accent2/70 mb-2" />
            <span>{item.title}</span>
          </div>
        )}

        {/* Top badges */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
          {item.featured && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-accent/90 text-white shadow">
              <Sparkles size={10} /> Featured
            </span>
          )}
          {parsed.type === 'youtube' && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600/90 text-white">YouTube</span>
          )}
          {parsed.type === 'facebook' && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#1877F2]/90 text-white">Facebook</span>
          )}
          {parsed.type === 'mp4' && shouldAutoplay && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/60 border border-white/15 text-emerald-300 backdrop-blur-sm">
              Auto-Play
            </span>
          )}
        </div>

        {/* Media Controls Overlay */}
        <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
          {parsed.type === 'mp4' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMuted((m) => !m);
              }}
              className="p-2 rounded-full bg-black/65 border border-white/15 text-white hover:bg-accent/80 backdrop-blur-md transition"
              title={muted ? 'Unmute' : 'Mute'}
              aria-label={muted ? 'Unmute video' : 'Mute video'}
            >
              {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenLightbox(item);
            }}
            className="p-2 rounded-full bg-black/65 border border-white/15 text-white hover:bg-accent/80 backdrop-blur-md transition"
            title="Expand Theater View"
            aria-label="Expand Theater View"
          >
            <Maximize2 size={13} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="font-display font-bold text-lg leading-snug">{item.title}</h3>
          {item.status && (
            <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold border border-white/15 bg-white/5 text-zinc-300">
              {item.status}
            </span>
          )}
        </div>
        <p className="text-muted text-sm leading-relaxed mb-4 flex-1">{item.description}</p>
        {item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {item.tags.map((t) => (
              <span key={t} className="px-2.5 py-0.5 rounded-lg bg-white/5 border border-white/10 text-[11px] text-zinc-200">
                {t}
              </span>
            ))}
          </div>
        )}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => onOpenLightbox(item)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-accent/20 border border-accent2/40 hover:bg-accent transition"
          >
            <Maximize2 size={12} /> Watch Full
          </button>
          {item.liveUrl && (
            <a
              href={item.liveUrl}
              target={item.liveUrl.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-white/15 bg-white/5 hover:bg-white/10 transition"
            >
              Open Link <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
};
