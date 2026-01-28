import React, { useState, useEffect } from 'react';
import { API_CONFIG } from '../../../common/config';

const HomeBanner = () => {
  const [banner, setBanner] = useState(null);
  const [cloudImage, setCloudImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [starImage, setStarImage] = useState(null);

  // Unused detection for edge, but keeping it if needed later
  const isEdge = /Edg|Edge/.test(navigator.userAgent);

  useEffect(() => {
    // Fetch banner data
    fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.HOME_BANNERS}`)
      .then(res => res.json())
      .then(data => {
        const items = Array.isArray(data.data) ? data.data : [];
        const bannerItem = items.find(i => i.uid === 'homebanner') || null;
        const cloudItem = items.find(i => i.uid === 'cloud') || null;

        setBanner(bannerItem);

        if (cloudItem?.image) {
          const img = cloudItem.image;
          setCloudImage(
            img.formats?.medium?.url ||
            img.formats?.small?.url ||
            img.formats?.thumbnail?.url ||
            img.url
          );
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));

    // Fetch star data from coco-heads
    fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.COCO_HEADS}`)
        .then(res => res.json())
        .then(json => {
            const data = json.data || [];
            const starItem = data.find(d => !(d.icon_description && d.icons));
            if (starItem?.icons) {
                const starUrl = starItem.icons.formats?.small?.url ||
                    starItem.icons.formats?.thumbnail?.url ||
                    starItem.icons.url;
                setStarImage(starUrl);
            }
        })
        .catch(err => console.log("Star fetch error", err));
  }, []);

  if (loading) return <div className="min-h-screen bg-kelloggs-red text-white flex items-center justify-center text-[1.2rem]">Loading...</div>;
  if (!banner) return <div className="min-h-screen bg-kelloggs-red text-white flex items-center justify-center text-[1.2rem]">No banner data</div>;

  const logoImage =
    banner.nav_icon?.formats?.small?.url ||
    banner.nav_icon?.formats?.thumbnail?.url ||
    banner.nav_icon?.url;

  const heroImage =
    banner.image?.formats?.large?.url ||
    banner.image?.formats?.medium?.url ||
    banner.image?.url;

  const Cloud = ({ className }) =>
    cloudImage && (
      <img
        src={cloudImage}
        alt="Cloud"
        className={`absolute pointer-events-none z-[3] ${className}`}
      />
    );

  return (
    <div className="relative min-h-screen xl-wide:min-h-0 xl-wide:h-[900px] bg-kelloggs-red overflow-visible xl-wide:overflow-hidden w-full m-0 p-0 flex flex-col font-kelloggs pt-20 sm:pt-24 md:pt-28 mx-auto">
      <style>{`
        @media (min-width: 2600px) {
            .hero-image-zoom-fix {
                max-height: 850px !important;
                max-width: 75% !important;
            }
        }
      `}</style>
      
      {/* Logo - DESKTOP OPTIMIZED - z-50 to stay above navbar dropdown */}
      {logoImage && (
        <div className="
            absolute top-0 
            left-[2%] xxs:left-[2%] sm:left-[3%] md:left-[3%] tablet:left-[5%]
            z-50
            bg-white/95 rounded-b-[12px] sm:rounded-b-[15px] tablet:rounded-b-[30px] 
            flex items-center justify-center
            w-[3.5rem] h-[4.5rem]
            xxs:w-[4rem] xxs:h-[5rem]
            sm:w-[5rem] sm:h-[6.5rem]
            tablet:w-[7rem] tablet:h-[8.5rem]
            wide:w-[9rem] wide:h-[11rem] 
            shadow-lg
        ">
          <img 
            src={logoImage} 
            alt="Logo" 
            className="
                object-contain rounded-[12px] sm:rounded-[16px]
                w-[28px] h-[50px]
                xxs:w-[35px] xxs:h-[60px]
                sm:w-[45px] sm:h-[80px]
                tablet:w-[65px] tablet:h-[110px]
                wide:w-[90px] wide:h-[140px]
            " 
          />
        </div>
      )}

      {/* Main Content Area - RESPONSIVE LAYOUT */}
      <div className="
        h-auto flex-1 
        flex flex-col-reverse min-[960px]:flex-row 
        items-center min-[960px]:items-end
        justify-between 
        relative mx-auto w-full
        px-4 min-[960px]:px-0
        max-w-full xl-wide:max-w-[1920px]
      ">
        
        {/* Left Section - Text Content */}
        <div className={`
            flex-1 z-[20] 
            flex flex-col justify-center items-start min-[960px]:self-center
            w-full min-[960px]:w-auto
            px-4 sm:px-6 
            min-[960px]:pl-[8%]
            xl-wide:pl-[12%]
            pb-8 pt-10
            sm:pb-12 sm:pt-14
            md:pb-16 md:pt-16
            min-[960px]:pb-12 min-[960px]:pt-28
            xl-wide:pt-28 xl-wide:pb-12
        `}>
              {/* Badge - reduced bottom margin */}
              <div className="mb-3 xxs:mb-4 sm:mb-5 md:mb-6 min-[960px]:mb-[1.5rem] bg-kelloggs-gold py-1.5 xxs:py-2 px-3 xxs:px-4 md:py-[0.6rem] md:px-[1.5rem] tablet:py-[0.8rem] tablet:px-[2rem] rounded-full inline-flex items-center justify-center shadow-md">
                <h3 className={`
                    m-0 font-medium leading-none tracking-normal text-kelloggs-red whitespace-nowrap
                    text-xs xxs:text-sm sm:text-base 
                    ${isEdge ? 'md:text-[clamp(1.2rem,1.5vw,1.6rem)]' : 'md:text-[clamp(1rem,1.3vw,1.4rem)]'}
                `}>
                    {banner.topheading}
                </h3>
              </div>

              {/* H1 Title - proper line-height for multi-line heading */}
              <h1 className={`
                font-bold text-white text-left mb-4 xxs:mb-5 sm:mb-6 md:mb-8 min-[960px]:mb-[2rem] 
                leading-[1.15] sm:leading-[1.12] md:leading-[1.08]
                text-2xl xxs:text-3xl sm:text-4xl 
                ${isEdge ? 'md:text-[clamp(3.5rem,5vw,6rem)]' : 'md:text-[clamp(3rem,4.5vw,5.5rem)]'}
                drop-shadow-sm w-full
              `}>
                {banner.title && banner.title.split(' ').length > 1 ? (
                  <>
                    {banner.title.split(' ')[0]}
                    <br />
                    <span className="whitespace-nowrap">
                        {banner.title.split(' ').slice(1).join(' ')}
                    </span>
                  </>
                ) : (
                  banner.title
                )}
              </h1>

              {/* Description - proper line spacing for readability */}
              <p className={`
                text-white font-medium leading-[1.6] sm:leading-[1.55] md:leading-[1.5] mb-5 xxs:mb-6 sm:mb-8 md:mb-10 min-[960px]:mb-[2.5rem] text-left max-w-none
                text-xs xxs:text-sm sm:text-base 
                ${isEdge ? 'md:text-[clamp(1.2rem,1.7vw,1.8rem)]' : 'md:text-[clamp(1rem,1.5vw,1.6rem)]'}
              `}>
                {banner.description}
              </p>

              {/* Button - DESKTOP OPTIMIZED with improved mobile sizing */}
              <button
                className={`
                    rounded-full border-none font-bold inline-flex items-center cursor-pointer transition-all duration-300 font-kelloggs shadow-lg
                    ${isHovered ? 'bg-kelloggs-gold scale-105' : 'bg-white scale-100'} text-kelloggs-red
                    text-xs xxs:text-sm sm:text-base md:text-[clamp(0.9rem,1.4vw,1.5rem)]
                    py-2 px-4 xxs:py-2.5 xxs:px-5 sm:py-3 sm:px-6 md:py-[clamp(0.7rem,1vh,1.1rem)] md:px-[clamp(1.5rem,2.2vw,2.5rem)]
                `}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              >
                Play Now
                <div 
                    className="
                        w-6 h-6 sm:w-8 sm:h-8 md:w-[clamp(24px,2.5vw,36px)] md:h-[clamp(24px,2.5vw,36px)]
                        rounded-full flex items-center justify-center ml-2 md:ml-[clamp(8px,0.8vw,12px)]
                        bg-gradient-to-b from-[#ffb366] to-[#ff8a2b]
                        shadow-[2px_3px_0px_#F60945,0_4px_12px_rgba(0,0,0,0.1)]
                        transition-all duration-300
                    "
                >
                  <svg viewBox="0 0 24 24" fill="#fff" className="w-[60%] h-[60%] tablet:w-[70%] tablet:h-[70%]">
                    <polygon points="8,5 8,19 19,12" />
                  </svg>
                </div>
              </button>
        </div>

        {/* Right Section / Image Wrapper - RESPONSIVE */}
        <div className="flex-1 min-[960px]:flex-[1.6] h-full flex justify-center min-[960px]:justify-end items-end min-[960px]:self-end relative z-[5] w-full min-[960px]:w-auto mt-4 min-[960px]:mt-0">
          {heroImage && (
            <>
              <img 
                src={heroImage} 
                alt="Hero" 
                className={`
                    hero-image-zoom-fix
                    relative object-contain object-bottom z-[10]
                    max-w-[95%] min-[960px]:max-w-full
                    w-auto
                    h-[40vh] sm:h-[50vh] md:h-[65vh]
                    min-h-[280px] sm:min-h-[350px] min-[960px]:min-h-[550px]
                    ${isEdge ? 'min-[960px]:h-[clamp(550px,96vh,108vh)]' : 'min-[960px]:h-[clamp(550px,115vh,130vh)]'}
                    xl-wide:h-[750px] xl-wide:max-h-[750px]
                    min-w-[200px] sm:min-w-[300px]
                    min-[960px]:min-w-[500px]
                    mr-0 min-[960px]:mr-[5%] mb-0
                `} 
              />
              
              {/* Clouds - DESKTOP ONLY */}
              {/* Clouds - RESPONSIVE */}
              <Cloud className="
                block
                top-[10%] right-[5%] w-[18%] 
                sm:top-[15%] sm:right-[10%] sm:w-[15%]
                min-[960px]:top-[50%] min-[960px]:right-[20%] min-[960px]:w-[14%] 
                z-[3] opacity-90
              " />

              <Cloud className="
                block
                top-[20%] left-[5%] w-[15%]
                sm:top-[25%] sm:left-[8%] sm:w-[12%]
                min-[960px]:top-[20%] min-[960px]:left-[5%] min-[960px]:w-[8%]
                z-[4] opacity-90
                hidden sm:block
              " />
            </>
          )}
        </div>

        {/* Floating Star - DESKTOP OPTIMIZED */}
        {starImage && (
            <div className="
                absolute pointer-events-none z-[25] -rotate-12
                hidden sm:block
                bottom-[-10%] left-[-5%]
                sm:bottom-[-15%] sm:left-[-3%]
                md:bottom-[-20%] md:left-[-5%]
                tablet:bottom-[-30%] tablet:left-[-0%]
                w-[12vw] min-w-[120px] max-w-[250px]
                md:w-[15vw] md:min-w-[180px] md:max-w-[350px]
            ">
                <img src={starImage} alt="star" className="w-full h-auto drop-shadow-xl" />
            </div>
        )}
      </div>

    </div>
  );
};

export default HomeBanner;
