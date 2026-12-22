import { SITE_DATA } from '../data/siteData';

export type ProjectSection = 'website' | 'uiux' | '2d' | '3d' | 'motion';

export const SECTION_META: {
  id: ProjectSection;
  label: string;
  eyebrow: string;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'website',
    label: 'Websites',
    eyebrow: 'Web Development',
    title: 'Websites & E-commerce',
    subtitle: 'Responsive websites, e-commerce platforms, and interactive web experiences.',
  },
  {
    id: 'uiux',
    label: 'UI/UX',
    eyebrow: 'Interface & Experience',
    title: 'UI/UX Design',
    subtitle: 'Modern dark-mode interfaces, landing layouts, and user-focused prototypes.',
  },
  {
    id: '2d',
    label: '2D Animation',
    eyebrow: '2D Storytelling',
    title: '2D Animation',
    subtitle: 'Character animation, Bangla cartoon storytelling, and animated shorts.',
  },
  {
    id: '3d',
    label: '3D Animation',
    eyebrow: '3D & Blender',
    title: '3D Animation & Renders',
    subtitle: 'Product visuals, 3D motion shots, and cinematic visual effects.',
  },
  {
    id: 'motion',
    label: 'Motion Graphics',
    eyebrow: 'Motion & VFX',
    title: 'Motion Graphics & Reels',
    subtitle: 'Brand logo reveals, showreels, intro/outro animations, and kinetic typography.',
  },
];

export interface PortfolioItem {
  id: string;
  section: ProjectSection;
  title: string;
  description: string;
  tags: string[];
  thumbnail?: string;
  videoUrl?: string; // Supports YouTube, Shorts, Facebook Video/Reel, or MP4 URL
  liveUrl?: string;
  autoplay?: boolean;
  featured?: boolean;
  status?: 'Completed' | 'In Progress' | 'Experimental' | 'Concept';
  createdAt?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  createdAt: string;
}

export interface SeoSettings {
  siteUrl: string;
  seoTitle: string;
  metaDescription: string;
  metaKeywords: string;
  googleSiteVerification: string;
  ogImage: string;
  robots: 'index, follow' | 'noindex, nofollow';
  gaMeasurementId: string;
  customHeadMeta: string;
}

export interface DynamicContent {
  profileImage: string;
  nexvionLogo: string;
  projects: PortfolioItem[];
  gallery: GalleryItem[];
  seo: SeoSettings;
}

export const STORAGE_KEY = 'hasan_portfolio_admin_content_v2';
export const PASSWORD_KEY = 'hasan_portfolio_admin_pass_v1';
export const DEFAULT_ADMIN_PASSWORD = 'hasan2026';

export function getDefaultContent(): DynamicContent {
  return {
    profileImage: SITE_DATA.personal.profileImage,
    nexvionLogo: SITE_DATA.nexvion.logoPath,
    projects: [
      {
        id: 'proj_nexvion_web',
        section: 'website',
        title: 'Nexvion Shopping',
        description:
          'Entrepreneurial e-commerce platform uniting Electronics, Fashion, Apparel, Accessories & Home Goods.',
        tags: ['E-commerce', 'Web UI', 'Responsive'],
        liveUrl: 'https://nexvionshopping.sellshop.bd',
        thumbnail: SITE_DATA.nexvion.logoPath,
        videoUrl: '/videos/nexvion-outro-fast-reel.mp4',
        autoplay: true,
        featured: true,
        status: 'Completed',
      },
      {
        id: 'proj_portfolio_web',
        section: 'website',
        title: 'Personal Brand Portfolio',
        description:
          'Dark Obsidian frosted glass portfolio featuring the custom HASAN SVG signature reload intro & 3D flippable ID card.',
        tags: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
        liveUrl: '#hero',
        videoUrl: '/videos/Ahmed_Portfolio_Preview_720p60.mp4',
        autoplay: true,
        featured: true,
        status: 'Completed',
      },
      {
        id: 'proj_2d_sotota',
        section: '2d',
        title: '১০ টাকার সততা (Be Honest. Be Human.)',
        description: 'Original 2D Bangla animated moral storytelling short film (1:48).',
        tags: ['2D Animation', 'Storytelling', 'Bangla Short'],
        videoUrl: '/videos/TEN_TAKAR_SOTOTA_SHORT.mp4',
        autoplay: true,
        featured: true,
        status: 'Completed',
      },
      {
        id: 'proj_motion_reel',
        section: 'motion',
        title: 'Ahmed Portfolio Preview (720p60)',
        description: '31.5s portfolio motion graphics reel showcasing Blender 3D, After Effects, VFX & Nexvion.',
        tags: ['Motion Graphics', 'After Effects', 'VFX'],
        videoUrl: '/videos/Ahmed_Portfolio_Preview_720p60.mp4',
        autoplay: true,
        featured: true,
        status: 'Completed',
      },
      {
        id: 'proj_motion_nexvion',
        section: 'motion',
        title: 'Nexvion Shopping Fast Outro Reel',
        description: 'Official 7.4s animated logo reveal and brand outro for Nexvion Shopping.',
        tags: ['Logo Reveal', 'Brand Outro', 'Motion Design'],
        videoUrl: '/videos/nexvion-outro-fast-reel.mp4',
        autoplay: true,
        featured: false,
        status: 'Completed',
      },
    ],
    gallery: [
      {
        id: 'photo_portrait_main',
        title: 'Ahmed Al Hasan Chowdhury',
        category: 'Portrait',
        imageUrl: SITE_DATA.personal.profileImage,
        createdAt: 'Official Portrait',
      },
    ],
    seo: {
      siteUrl: '',
      seoTitle: 'Ahmed Al Hasan Chowdhury — Creative Web Developer & 2D/3D Animator',
      metaDescription: 'Turning Creative Ideas into Digital Experiences. Portfolio of Ahmed Al Hasan Chowdhury.',
      metaKeywords: 'Ahmed Al Hasan Chowdhury, Creative Web Developer, 2D Animation, 3D Animation, Motion Graphics, UI/UX Designer, Nexvion Shopping, Sylhet, Bangladesh',
      googleSiteVerification: '',
      ogImage: '/assets/profile.jpg',
      robots: 'index, follow',
      gaMeasurementId: '',
      customHeadMeta: '',
    },
  };
}

export function loadLocalContent(): DynamicContent {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultContent();
    const parsed = JSON.parse(raw) as Partial<DynamicContent>;
    const defaults = getDefaultContent();
    return {
      profileImage: parsed.profileImage || defaults.profileImage,
      nexvionLogo: parsed.nexvionLogo || defaults.nexvionLogo,
      projects: Array.isArray(parsed.projects) ? parsed.projects : defaults.projects,
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : defaults.gallery,
      seo: { ...defaults.seo, ...(parsed.seo || {}) },
    };
  } catch {
    return getDefaultContent();
  }
}

export function saveLocalContent(content: DynamicContent): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
    return true;
  } catch {
    return false;
  }
}

export function getAdminPassword(): string {
  try {
    return localStorage.getItem(PASSWORD_KEY) || DEFAULT_ADMIN_PASSWORD;
  } catch {
    return DEFAULT_ADMIN_PASSWORD;
  }
}

export function setAdminPassword(newPass: string): void {
  localStorage.setItem(PASSWORD_KEY, newPass.trim());
}

export function compressImageFile(file: File, maxDimension = 1280, quality = 0.84): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const isPng = file.type === 'image/png';
        resolve(canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', isPng ? undefined : quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function downloadJson(data: DynamicContent, filename = 'content.json'): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
