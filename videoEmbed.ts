export type VideoSourceType = 'mp4' | 'youtube' | 'facebook' | 'none';

export interface ParsedVideo {
  type: VideoSourceType;
  embedUrl: string;
  originalUrl: string;
  autoThumbnail?: string;
}

/**
 * Extracts a YouTube Video ID from standard watch, youtu.be, shorts, or embed URLs.
 */
export function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m && m[1]) return m[1];
  }
  return null;
}

/**
 * Parses YouTube, Facebook Video/Reel, or direct MP4 links into an autoplay-ready embed.
 */
export function parseVideoUrl(rawUrl?: string, autoplay = true): ParsedVideo {
  const url = (rawUrl || '').trim();
  if (!url) return { type: 'none', embedUrl: '', originalUrl: '' };

  // YouTube / Shorts
  const ytId = extractYouTubeId(url);
  if (ytId) {
    const ap = autoplay ? '1' : '0';
    return {
      type: 'youtube',
      originalUrl: url,
      embedUrl: `https://www.youtube.com/embed/${ytId}?autoplay=${ap}&mute=1&loop=1&playlist=${ytId}&playsinline=1&rel=0&modestbranding=1&controls=1`,
      autoThumbnail: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
    };
  }

  // Facebook Videos / Reels / fb.watch
  if (/facebook\.com|fb\.watch/i.test(url)) {
    const encoded = encodeURIComponent(url);
    return {
      type: 'facebook',
      originalUrl: url,
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encoded}&show_text=false&autoplay=${autoplay ? 'true' : 'false'}&mute=true&t=0`,
    };
  }

  // Direct MP4 / WebM / local /videos/ path
  return {
    type: 'mp4',
    originalUrl: url,
    embedUrl: url,
  };
}
