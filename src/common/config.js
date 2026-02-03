// Centralized configuration for the application

// API Configuration
export const API_CONFIG = {
    BASE_URL: process.env.REACT_APP_STRAPI_URL || 'http://localhost:1337',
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
        SEND_EMAIL:'/api/send-registration-email',
    },
    API_ACCESS_TOKEN:`fa11f3f88c51dabb35225c63edda42287e11e09ff9737c0adef319aa3bac81d274bf9cf9485944ed7f9ef217fab1c46cf1cc4d72a3e259ceef3229b297e2704cf8dee1b9358da6cf95301c14f56fd4af6fdf3ac8df23a46f5ab5d8f6528431750b92fee5ac43ac6c53d1ecdc54d8002d3487967d85f599a4d38038eb9eab2bd4`
};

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
    videos: '/assetss',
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
