import React, { useState, useEffect } from 'react';
import { API_CONFIG } from '../../../common/config';

import LoadingSpinner from '../../Common/LoadingSpinner';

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

  if (loading) return <LoadingSpinner />;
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
    <div className="home-banner-layout-target relative min-h-[750px] xl-wide:min-h-[900px] xl-wide:h-auto bg-kelloggs-red overflow-visible w-full m-0 p-0 flex flex-col font-kelloggs pt-32 sm:pt-36 md:pt-40 mx-auto">
      <style>{`
        /* 90% scale (viewport 1850px - 2225px) 
           - Case 1: > 1000px height (zoomed out / tall)
           - Case 2: > 2000px width (wide screens like 2160px, regardless of height) 
        */
        @media (min-width: 1850px) and (max-width: 2225px) and (min-height: 1000px), 
               (min-width: 2000px) and (max-width: 2225px) {
            .hero-image-zoom-fix {
                transform: translateX(30%) !important;
            }
            .cloud-zoom-fix {
                transform: translateX(45%) !important;
                top: 5% !important;
            }
            .cloud-right-zoom-fix {
                right: 2% !important;
                transform: translateX(60%) scaleX(-1) !important;
            }
        }
        /* 80% scale (viewport 2226px - 2599px) */
        @media (min-width: 2226px) and (max-width: 2599px) {
            .hero-image-zoom-fix {
                transform: translateX(22%) !important;
            }
            .cloud-zoom-fix {
                transform: translateX(50%) !important;
            }
            .cloud-right-zoom-fix {
                transform: translateX(130%) scaleX(-1) !important;
            }
        }
        /* 67% scale and below (viewport 2600px+) */
        @media (min-width: 2600px) {
            .hero-image-zoom-fix {
                transform: translateX(30%) !important;
                max-height: 850px !important;
            }
            .cloud-zoom-fix {
                transform: translateX(65%) !important;
            }
            .cloud-right-zoom-fix {
                transform: translateX(160%) scaleX(-1) !important;
            }
        }
        @media (min-width: 960px) and (max-width: 2150px) and (max-aspect-ratio: 4/3) {
             .home-banner-layout-target {
                 min-height: 70vh !important;
                 max-width: 90% !important;
                 overflow: visible !important;
             }
             .hero-image-zoom-fix {
                 transform: translateX(15%) !important;
                 max-height: 85vh !important;
                 max-width: 70% !important;
             }
             .left-section-fix {
                 max-width: 40% !important;
             }
             .star-zoom-fix {
                 left: -10% !important;
                 bottom: -15% !important;
             }
             .cloud-zoom-fix {
                 top: 10% !important;
                 left: 33% !important;
             }
             .cloud-right-zoom-fix {
                 right: 0% !important;
                 top: 35% !important;
                 transform: scaleX(-1) !important;
             }
        }
        
        /* Specific fix for 1200px - 1500px overlap */
        @media (min-width: 1200px) and (max-width: 1500px) {
             .hero-image-zoom-fix {
                 transform: translateX(10%) !important;
                 max-width: 90% !important;
                 max-height: 80vh !important;
             }
             .cloud-zoom-fix {
                 top: 5% !important;
             }
             .cloud-right-zoom-fix {
                 right: 10% !important;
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
                object-contain rounded-[0.75rem] sm:rounded-[1rem]
                w-[2.25rem] h-[4rem]
                xxs:w-[2.5rem] xxs:h-[4.375rem]
                sm:w-[2.8rem] sm:h-[5rem]
                tablet:w-[4rem] tablet:h-[6.875rem]
                wide:w-[5.6rem] wide:h-[8.75rem]
            " 
          />
        </div>
      )}

      {/* Main Content Area - RESPONSIVE LAYOUT */}
      <div className="
        h-auto flex-1 
        flex flex-col-reverse min-[960px]:flex-row 
        items-center min-[960px]:items-center
        justify-between 
        relative mx-auto w-full
        px-4 min-[960px]:px-0
        max-w-full xl-wide:max-w-[87.5rem]
      ">
        
        {/* Left Section - Text Content */}
        <div className={`
            flex-1 z-[20] 
            flex flex-col justify-center items-start min-[960px]:self-center
            w-full min-[960px]:max-w-[50%] min-[1600px]:max-w-[50%] min-[2000px]:max-w-[50%]
            px-4 sm:px-6 
            min-[960px]:pl-[15%]
            xl-wide:pl-[15%]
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
                        w-6 h-6 sm:w-8 sm:h-8 md:w-[clamp(1.5rem,2.5vw,2.25rem)] md:h-[clamp(1.5rem,2.5vw,2.25rem)]
                        rounded-full flex items-center justify-center ml-2 md:ml-[clamp(0.5rem,0.8vw,0.75rem)]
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
        <div className="flex-1 min-[960px]:flex-[1.6] min-[960px]:absolute min-[960px]:top-0 min-[960px]:bottom-0 min-[960px]:right-0 h-full flex justify-center min-[960px]:justify-end items-end relative z-[5] w-full min-[960px]:w-auto mt-4 min-[960px]:mt-0">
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
                    min-h-[17.5rem] sm:min-h-[21.8rem] min-[960px]:min-h-[31.25rem] min-[1150px]:min-h-[40.6rem]
                    ${isEdge ? 'min-[960px]:h-[clamp(500px,80vh,95vh)] min-[1150px]:h-[clamp(650px,85vh,95vh)]' : 'min-[960px]:h-[clamp(500px,80vh,95vh)] min-[1150px]:h-[clamp(650px,90vh,100vh)]'}
                    xl-wide:h-[50rem] xl-wide:max-h-[50rem]
                    min-w-[12.5rem] sm:min-w-[18.75rem]
                    min-[960px]:min-w-[25rem] min-[1150px]:min-w-[31.25rem]
                    mr-0 min-[1200px]:mr-[5%] min-[1600px]:mr-0 min-[1600px]:right-[5%] min-[2200px]:mr-[2%] mb-0
                `} 
              />
              
              {/* Clouds - DESKTOP ONLY */}
              {/* Clouds - RESPONSIVE */}
              <Cloud className="
                cloud-right-zoom-fix
                block
                top-[10%] right-[5%] w-[18%] 
                sm:top-[15%] sm:right-[10%] sm:w-[15%]
                min-[960px]:top-[50%] min-[960px]:right-[10%] min-[1200px]:right-[21%] min-[1600px]:right-[13%] min-[2500px]:right-[10%] min-[960px]:w-[14%] 
                z-[3] opacity-90 scale-x-[-1]
              " />

              <Cloud className="
                cloud-zoom-fix
                block
                top-[20%] left-[5%] w-[15%]
                sm:top-[25%] sm:left-[8%] sm:w-[12%]
                min-[960px]:top-[5%] min-[960px]:left-[2%] lg:top-[8%] lg:left-[5%] min-[1150px]:left-[4%] min-[1150px]:top-[10%] min-[1600px]:top-[5%] min-[2500px]:left-[20%] min-[2500px]:top-[10%] min-[960px]:w-[8%]
                z-[4] opacity-90
                hidden sm:block
              " />
            </>
          )}
        </div>

        {/* Floating Star - DESKTOP OPTIMIZED */}
        {starImage && (
            <div className="
                absolute pointer-events-none z-[10] -rotate-12
                hidden sm:block
                bottom-[-12%] left-[1%]
                sm:bottom-[-15%] sm:left-[1%]
                md:bottom-[-20%] md:left-[-1%]
                tablet:bottom-[-25%] tablet:left-[1%]
                w-[12vw] min-w-[7.5rem] max-w-[15.6rem]
                md:w-[15vw] md:min-w-[11.25rem] md:max-w-[21.8rem]
                xl-wide:left-[-14%]
            ">
                <img src={starImage} alt="star" className="w-full h-auto drop-shadow-xl" />
            </div>
        )}

      </div>

    </div>
  );
};

export default HomeBanner;
