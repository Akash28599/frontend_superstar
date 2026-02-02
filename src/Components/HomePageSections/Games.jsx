import React, { useEffect, useState, useRef } from "react";
import { API_CONFIG } from '../../common/config';
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const sample = [
  { name: "Game1", thumbnail: '', printable: '/assetss/BrainGameVol1.pdf' },
  { name: "Game2", thumbnail: '', printable: '/assetss/BrainGameVol2.pdf' },
  { name: "Game3", thumbnail: '', printable: '/assetss/BrainGameVol3.pdf' },
  { name: "Game4", thumbnail: '', printable: '/assetss/BrainGameVol4.pdf' },
  { name: "Game5", thumbnail: '', printable: '/assetss/BrainGameVol5.pdf' }
];

export default function PrintableGames() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.GAMES}`;

    fetch(url)
      .then((r) => r.json())
      .then((json) => {
        const data = json?.data ?? [];

        const dataWithPrintable = data.map((item) => {
          if (!item.printable) {
            const fallback = sample.find((s) => s.name === item.name);
            return {
              ...item,
              printable: fallback?.printable || null,
            };
          }
          return item;
        });
        setItems(dataWithPrintable);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load games:", err);
        setLoading(false);
      });
  }, []);

  async function downloadPrintable(item) {
    let fileUrl = null;
    let filename = "printable.pdf";

    if (typeof item.printable === "string") {
      fileUrl = item.printable;
      filename = item.printable.split("/").pop();
    } else if (Array.isArray(item.printable) && item.printable[0]) {
      fileUrl = item.printable[0].url;
      filename = item.printable[0].name || `printable-${item.id}${item.printable[0].ext || ".pdf"}`;
    }

    if (!fileUrl) return;

    setDownloadingId(item.id);

    const a = document.createElement("a");
    a.href = fileUrl;
    a.download = filename;
    a.target = "_self";
    document.body.appendChild(a);
    a.click();
    a.remove();

    setDownloadingId(null);
  }

  const scroll = (direction) => {
    if (scrollRef.current) {
        const { current } = scrollRef;
        const scrollAmount = 300;
        if (direction === 'left') {
            current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        } else {
            current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    }
  };

  if (loading) {
    return (
      <section className="py-16 px-8 text-center bg-white min-h-[400px] flex flex-col items-center justify-center">
        <h2 className="text-[2.4rem] font-bold text-kelloggs-red mb-2">Printable games</h2>
        <p className="text-[#666] font-normal max-w-[880px]">Loading printable games — please wait.</p>
      </section>
    );
  }

  return (
    <section className="bg-white py-8 xxs:py-10 sm:py-12 lg:py-16 px-3 xxs:px-4 sm:px-6 overflow-hidden font-kelloggs mt-6 md:mt-8">
      <div className="w-full max-w-full sm:max-w-[1600px] mx-auto overflow-x-hidden">
        
        {/* Title */}
        <div className="text-center mb-6 sm:mb-8 lg:mb-12">
          <h2 className="text-[1.75rem] xxs:text-[2rem] sm:text-[2.5rem] lg:text-[3rem] tablet:text-[3.4rem] text-kelloggs-red font-medium tracking-normal leading-tight">
            Printable games
          </h2>
        </div>

        {/* Relative wrapper for Arrows + List */}
        <div className="relative w-full">
            {/* Left Arrow */}
            <button 
                onClick={() => scroll('left')}
                className="
                    hidden lg:flex absolute left-4 top-1/2 -translate-y-1/2 z-30
                    w-12 h-12 bg-white text-kelloggs-red rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.15)] border border-gray-100
                    items-center justify-center
                    hover:scale-110 hover:shadow-xl transition-all duration-300
                "
                aria-label="Scroll left"
            >
                <FaChevronLeft size={20} />
            </button>

            {/* Games Grid - Horizontal Scrollable Row */}
            <div 
                ref={scrollRef}
                className="
                    flex flex-wrap lg:flex-nowrap gap-4 sm:gap-6 
                    overflow-visible lg:overflow-x-auto 
                    justify-center lg:justify-start wide:justify-center
                    lg:snap-x lg:snap-mandatory
                    pb-12 sm:pb-20 pt-2 sm:pt-4 
                    px-4 sm:px-8 lg:px-16
                    scrollbar-hide
                "
            >
            {items.map((item) => {
                const thumb =
                (item.thumbnail &&
                    item.thumbnail.formats &&
                    item.thumbnail.formats.thumbnail &&
                    item.thumbnail.formats.thumbnail.url) ||
                (item.thumbnail && item.thumbnail.url) ||
                null;
                const printable = item.printable && item.printable[0];
                const hasPdf = !!(printable || printable.url);

                return (
                <div 
                    key={item.id} 
                    className="
                        flex-none snap-center
                        w-[220px] xxs:w-[240px] xs:w-[260px] sm:w-[280px] tablet:w-[320px] 
                        bg-white border-[4px] sm:border-[6px] border-[#f0f0f0] rounded-lg 
                        p-2 sm:p-3 
                        flex flex-col items-center 
                        shadow-[0_4px_12px_rgba(0,0,0,0.06)]
                        group hover:shadow-lg transition-shadow duration-300
                    "
                >
                    {/* Image Container */}
                    <div className="
                        w-full h-[260px] tablet:h-[300px] 
                        bg-white rounded flex items-center justify-center 
                        p-2 flex-shrink-0
                    ">
                    {thumb ? (
                        <img
                        src={thumb}
                        alt={item.name || `game-${item.id}`}
                        className="w-full h-full object-contain block max-w-full"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#aaa] bg-[#fafafa] font-normal">
                        No image
                        </div>
                    )}
                    </div>

                    {/* Download Area - Centered */}
                    <div
                    className="
                        w-full flex items-center justify-center gap-3 mt-auto relative cursor-pointer
                        py-3 px-4 rounded-[22px]
                        transition-all duration-300
                        hover:bg-kelloggs-gold/10
                    "
                    onClick={() => hasPdf && downloadPrintable(item)}
                    >
                    {/* Hover Background Pill Effect */}
                    <div className="absolute inset-0 rounded-[22px] bg-transparent group-hover:bg-kelloggs-gold transition-colors duration-300 -z-0" />

                    {/* Text */}
                    <div className="text-center z-10">
                        <div className="text-[20px] tablet:text-[22px] text-kelloggs-red font-extrabold capitalize">
                        Download
                        </div>
                    </div>

                    {/* Play Button */}
                    <div className="flex z-10">
                        <button
                        className={`
                            w-[46px] h-[46px] tablet:w-[50px] tablet:h-[50px]
                            rounded-full border-none outline-none flex items-center justify-center
                            text-white text-[16px] tablet:text-[18px]
                            shadow-[2px_3px_0px_#F60945,0_6px_18px_rgba(0,0,0,0.18)]
                            transition-transform duration-300
                            ${hasPdf ? 'bg-gradient-to-b from-[#ffb366] to-[#ff8a2b] cursor-pointer group-hover:scale-110' : 'bg-[#eee] cursor-not-allowed'}
                        `}
                        disabled={!hasPdf || downloadingId === item.id}
                        title={hasPdf ? "Download printable" : "Printable not available"}
                        >
                        {downloadingId === item.id ? "..." : (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="#fff">
                                <polygon points="8,5 8,19 19,12" />
                            </svg>
                        )}
                        </button>
                    </div>
                    </div>
                </div>
                );
            })}
            </div>

            {/* Right Arrow */}
            <button 
                onClick={() => scroll('right')}
                className="
                    hidden lg:flex absolute right-4 top-1/2 -translate-y-1/2 z-30
                    w-12 h-12 bg-white text-kelloggs-red rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.15)] border border-gray-100
                    items-center justify-center
                    hover:scale-110 hover:shadow-xl transition-all duration-300
                "
                aria-label="Scroll right"
            >
                <FaChevronRight size={20} />
            </button>
        </div>

        {/* See More Button */}
        <div className="text-center mt-8 w-full">
          <button className="btn-hover-effect px-10 py-3 rounded-full font-bold text-xl inline-flex items-center gap-3">
            See more
            <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
               <polygon points="5,3 19,12 5,21 5,3" />
            </svg>
          </button>
        </div>

      </div>
    </section>
  );
}