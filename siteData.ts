export const SITE_DATA = {
  personal: {
    name: 'Ahmed Al Hasan Chowdhury',
    shortBrand: 'HASAN',
    role: 'Creative Web Developer | 2D & 3D Animation Creator',
    tagline: 'Turning Creative Ideas into Digital Experiences.',
    location: 'Sylhet, Bangladesh',
    education: {
      school: 'Police Line High School, Sylhet',
      college: 'Shah Jalal Jamia Islamia School and College',
      batch: 'HSC Batch — 2027',
    },
    profileImage: '/assets/profile.jpg',
    bio: [
      "Hi, I'm Ahmed Al Hasan Chowdhury, a creative digital enthusiast passionate about building modern websites and creating engaging visual experiences.",
      'My interests include web development, 2D and 3D animation, motion graphics, and digital content creation.',
      'I enjoy transforming creative ideas into visually appealing and functional digital experiences.',
      "I'm also involved in building my own digital business brand, Nexvion Shopping.",
    ],
  },
  // Verified official contact channels ONLY
  contact: {
    email: 'nexvionshopping@gmail.com',
    emailHref: 'mailto:nexvionshopping@gmail.com',
    whatsappNumber: '+8801601906767',
    whatsappHref: 'https://wa.me/8801601906767',
    whatsappLabel: "Let's Talk on WhatsApp",
    facebookProfileHref: 'https://web.facebook.com/profile.php?id=61583915771916',
    formEndpoint: '', // Optional: paste your Formspree endpoint URL here
  },
  nexvion: {
    name: 'NEXVION SHOPPING',
    tagline: 'Everything You Need, All in One Place.',
    description:
      'Nexvion Shopping is my entrepreneurial e-commerce project, created to bring different product categories together in one convenient online shopping destination.',
    categories: ['E-commerce', 'Electronics', 'Fashion', 'Apparel', 'Accessories', 'Home Goods'],
    websiteUrl: 'https://nexvionshopping.sellshop.bd',
    facebookUrl: 'https://web.facebook.com/nexvion.shopping',
    logoPath: '/assets/nexvion-logo.png',
  },
  expertise: [
    {
      title: 'Web Development',
      items: [
        'Website Design',
        'Frontend Development',
        'Responsive Web Design',
        'Interactive Website Experiences',
        'E-commerce Website Development',
      ],
    },
    {
      title: '2D Animation',
      items: [
        '2D Character Animation',
        'Cartoon Animation',
        'Storytelling',
        'Animated Explainer Videos',
      ],
    },
    {
      title: '3D Animation',
      items: [
        '3D Visual Animation',
        'Product Animation',
        '3D Motion Design',
        'Cinematic Visual Effects',
      ],
    },
    {
      title: 'Creative Technology',
      items: [
        'Motion Graphics',
        'Blender 3D & After Effects',
        'Adobe Premiere Pro & VFX',
        'Digital Branding',
      ],
    },
  ],
  webProjects: [
    {
      title: 'Nexvion Shopping',
      category: 'E-commerce',
      description: 'Entrepreneurial e-commerce platform uniting Electronics, Fashion, Apparel, Accessories & Home Goods.',
      tech: ['E-commerce', 'Web UI', 'Responsive'],
      liveUrl: 'https://nexvionshopping.sellshop.bd',
      sourceUrl: '',
    },
    {
      title: 'Personal Brand Portfolio',
      category: 'Portfolio',
      description: 'Dark cinematic portfolio featuring the custom HASAN SVG signature reload animation.',
      tech: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
      liveUrl: '#hero',
      sourceUrl: '',
    },
  ],
  showreel: [
    {
      category: 'Motion Graphics Showreel',
      title: 'Ahmed Portfolio Preview (720p60)',
      description: '31.5s portfolio motion graphics reel showcasing Blender 3D, After Effects, VFX & Nexvion.',
      videoUrl: '/videos/Ahmed_Portfolio_Preview_720p60.mp4',
    },
    {
      category: '2D Cartoon Animation',
      title: '১০ টাকার সততা (Be Honest. Be Human.)',
      description: 'Original 2D Bangla animated moral storytelling short film (1:48).',
      videoUrl: '/videos/TEN_TAKAR_SOTOTA_SHORT.mp4',
    },
    {
      category: 'Brand Logo Reveal',
      title: 'Nexvion Shopping Fast Outro Reel',
      description: 'Official 7.4s animated logo reveal and brand outro for Nexvion Shopping.',
      videoUrl: '/videos/nexvion-outro-fast-reel.mp4',
    },
    {
      category: '3D Product Animation',
      title: 'Upcoming 3D / VFX Creation',
      description: 'Add your next MP4 video to /public/videos/ and update videoUrl here.',
      videoUrl: '',
    },
  ],
  creativeProjects: [
    {
      title: 'HASAN Signature Reveal',
      status: 'Completed' as const,
      description: 'Custom animated SVG handwriting reveal used as this website reload splash screen.',
    },
    {
      title: '১০ টাকার সততা (2D Short)',
      status: 'Completed' as const,
      description: 'Original 2D Bangla cartoon storytelling animation included in the Showreel.',
    },
    {
      title: 'Nexvion Outro Logo Reveal',
      status: 'Completed' as const,
      description: 'Fast motion graphics logo reveal created for Nexvion Shopping.',
    },
    {
      title: 'More 3D & Web Experiments',
      status: 'In Progress' as const,
      description: 'Ongoing creative experiments in Blender 3D, motion design, and interactive web UIs.',
    },
  ],
  services: [
    { title: 'Website Development', description: 'Clean, fast, responsive websites built with modern frontend tech.' },
    { title: 'Landing Page Design', description: 'High-impact launch pages crafted for clarity and strong conversion.' },
    { title: 'E-commerce Website Development', description: 'Modern online stores built for smooth browsing and checkout.' },
    { title: '2D Animation', description: 'Expressive character, cartoon, and explainer storytelling.' },
    { title: '3D Animation', description: 'Sleek 3D product visuals, motion design, and cinematic shots.' },
    { title: 'Motion Graphics', description: 'Logo reveals, title sequences, and dynamic social-ready motion.' },
    { title: 'Promotional Video Creation', description: 'Engaging promotional videos tailored for brands and products.' },
  ],
  process: [
    { num: '01', title: 'IDEA', desc: 'Understanding the creative vision.' },
    { num: '02', title: 'PLANNING', desc: 'Planning the design and workflow.' },
    { num: '03', title: 'CREATION', desc: 'Building websites and producing animations.' },
    { num: '04', title: 'REFINEMENT', desc: 'Improving details and visual quality.' },
    { num: '05', title: 'DELIVERY', desc: 'Presenting the final digital experience.' },
  ],
};
