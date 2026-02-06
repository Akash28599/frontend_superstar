// Centralized configuration for the application

// Detect the appropriate backend URL based on current domain
const getBackendUrl = () => {
  // For local development
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return process.env.REACT_APP_STRAPI_URL_LOCAL || 'http://localhost:1337';
  }

  // For production - use same domain with /backend path
  const protocol = window.location.protocol; // https:
  const host = window.location.host; // kelloggssuperstars.com or www.kelloggssuperstars.com
  
  return `${protocol}//${host}/backend`;
};

// API Configuration
export const API_CONFIG = {
    BASE_URL: getBackendUrl(),
    ENDPOINTS: {
        HOME_BANNERS: '/api/homebanners?populate=*',
        COCO_HEADS: '/api/coco-heads?populate=*',
        OUR_PRODUCTS: '/api/our-products?populate=*',
        QUIZ_LANDING: '/api/quiz-landing-page?populate=*',
        CLUB_LANDING: '/api/clubs-landing-page?populate=*',
        STORIES: '/api/stories?populate=*',
        BLOGS: '/api/blogs?populate=*',
        PRODUCTS: '/api/products?populate=*',
        GAMES: '/api/games?populate=*',
        FOOTER: '/api/sitesettings?populate=*',
        NAVBAR: '/api/navbars?populate=*',
        MEDIA_UPLOAD: '/api/upload',
        STUDENTS_QUIZ_REGISTRATION: '/api/students-quiz-registrations',
        SCHOOL_QUIZ_REGISTRATION: '/api/school-quiz-registrations',
        SEND_EMAIL: '/api/send-registration-email',
    },
    API_ACCESS_TOKEN: `ac826f87bac8733f1981b5dfb7f36246d1a4b46b4195e2fc30ea996ec8c78b57776b643c43cbfe04c2c3ec37824dd538d17672b930896b0fcc20a36c55bd410997b35f335acea3664e12094330ea013400d2b453d5d1218d0cea5460563e41c917a499fffc38358fe2888774a1af56f8ae952a2099a5dbe82c91a5f109b68d79`
};

// Optional: Add this for debugging
console.log('Backend URL:', API_CONFIG.BASE_URL);

// Theme Colors
export const COLORS = {
    red: '#F60945',
    gold: '#FBCA05',
    white: '#FFFFFF',
    black: '#000000',
    kelloggs: {
        red: '#F60945',
        gold: '#FBCA05',
    }
};

// Font Configuration
export const FONTS = {
    primary: '"Kellogg\'s Sans", Arial, sans-serif',
};

// Breakpoints for responsive design
export const BREAKPOINTS = {
    mobile: '320px',
    mobileLarge: '480px',
    tablet: '768px',
    tabletLarge: '1024px',
    laptop: '1280px',
    laptopLarge: '1366px',
    desktop: '1440px',
    desktopLarge: '1536px',
    wide: '1920px',
};

// External URLs
export const EXTERNAL_URLS = {
    youtube: 'https://www.youtube.com/@kelloggsnigeria2248',
    facebook: 'https://www.facebook.com/KelloggsNG',
    instagram: 'https://www.instagram.com/kelloggs_ng/',
    twitter: 'https://twitter.com/Kelloggs_NG',
};

// Asset Paths
export const ASSETS = {
    pdfs: '/assets/pdfs',
    images: '/assets/images',
    videos: '/assets/videos', // Fixed typo
};

// App Routes
export const ROUTES = {
    home: '/',
    scholarship: '/scholarship',
    quiz: '/quiz',
    club: '/club',
    games: '/games',
    stories: '/stories',
    blog: '/blog',
    contact: '/contact',
};

const config = {
    API_CONFIG,
    COLORS,
    FONTS,
    BREAKPOINTS,
    EXTERNAL_URLS,
    ASSETS,
    ROUTES,
};

export default config;