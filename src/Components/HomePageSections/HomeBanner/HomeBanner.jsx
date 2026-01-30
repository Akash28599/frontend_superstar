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

      {/* Main Content Area - ROBUST GRID LAYOUT */}
      <div className="
        h-auto flex-1 
        grid grid-cols-1 min-[960px]:grid-cols-[45%_55%]
        items-end
        relative mx-auto w-full
        max-w-full xl-wide:max-w-[100rem]
      ">
        
        {/* Left Section - Text Content */}
        <div className={`
            flex flex-col justify-center items-start 
            z-[20] 
            w-full 
            px-6 sm:px-10
            min-[960px]:pl-[25%] min-[960px]:pr-0
            pb-12 pt-28 min-[960px]:pb-24 min-[960px]:pt-0
            self-center
        `}>
              {/* Badge */}
              <div className="mb-3 xxs:mb-4 sm:mb-5 md:mb-6 min-[960px]:mb-[1.5rem] bg-kelloggs-gold py-1.5 xxs:py-2 px-3 xxs:px-4 md:py-[0.6rem] md:px-[1.5rem] tablet:py-[0.8rem] tablet:px-[2rem] rounded-full inline-flex items-center justify-center shadow-md">
                <h3 className={`
                    m-0 font-medium leading-none tracking-normal text-kelloggs-red whitespace-nowrap
                    text-xs xxs:text-sm sm:text-base 
                    ${isEdge ? 'md:text-[clamp(1.2rem,1.5vw,1.6rem)]' : 'md:text-[clamp(1rem,1.3vw,1.4rem)]'}
                `}>
                    {banner.topheading}
                </h3>
              </div>

              {/* H1 Title */}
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

              {/* Description */}
              <p className={`
                text-white font-medium leading-[1.6] sm:leading-[1.55] md:leading-[1.5] mb-5 xxs:mb-6 sm:mb-8 md:mb-10 min-[960px]:mb-[2.5rem] text-left max-w-none
                text-xs xxs:text-sm sm:text-base 
                ${isEdge ? 'md:text-[clamp(1.2rem,1.7vw,1.8rem)]' : 'md:text-[clamp(1rem,1.5vw,1.6rem)]'}
              `}>
                {banner.description}
              </p>

              {/* Button */}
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

        {/* Right Section / Image Wrapper - GRID ITEM */}
        <div className="relative w-full h-full flex items-end justify-center min-[960px]:justify-end min-[960px]:pr-0 z-[5]">
          {heroImage && (
            <>
              {/* Kid Image */}
              <img 
                src={heroImage} 
                alt="Hero" 
                className={`
                    relative z-[10] object-contain object-bottom
                    w-auto max-w-full
                    h-auto max-h-[90vh] min-[960px]:max-h-[110vh]
                    min-[1800px]:max-h-[110vh]
                    min-[960px]:mr-[10%]
                `} 
              />
              
              {/* Clouds - Positioned Relative to this Column */}
              <Cloud className="
                absolute block
                top-[10%] left-[5%] w-[11%]
                min-[960px]:top-[15%] min-[960px]:left-[-5%] min-[1400px]:left-[0%]
                z-[4] opacity-90
              " />

              <Cloud className="
                absolute block
                top-[35%] right-[5%] w-[16%]
                min-[960px]:top-[45%] min-[960px]:right-[10%] min-[1800px]:right-[15%]
                z-[3] opacity-90 scale-x-[-1]
              " />
            </>
          )}
        </div>

        {/* Floating Star */}
        {starImage && (
            <div className="
                absolute pointer-events-none z-[10] -rotate-12
                hidden sm:block
                bottom-[-12%] left-[1%]
                sm:bottom-[-15%] sm:left-[1%]
                md:bottom-[-20%] md:left-[1%]
                w-[12vw] min-w-[7.5rem] max-w-[15.6rem]
            ">
                <img src={starImage} alt="star" className="w-full h-auto drop-shadow-xl" />
            </div>
        )}

      </div>

    </div>
  );
};

export default HomeBanner;
