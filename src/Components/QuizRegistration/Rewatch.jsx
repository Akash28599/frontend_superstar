import { useState } from "react";
import { COLORS ,FONTS} from '../../common/config';
import VideoPopup from "../ScholarshipForm/YoutubeVideo/VideoPopup"
import VideoThumbnail from "../ScholarshipForm/YoutubeVideo/VideoThumbnail"

const Rewatch = ({ data }) => {
    const [activeVideo, setActiveVideo] = useState(null);
    const [activeImage, setActiveImage] = useState(null);
    return (
        <section className="mt-16 md:mt-[120px] text-center">
            <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#333] mb-6 md:mb-8">Missed an episode or two? Catch up with the Superstars</h2>
            <p className="text-sm sm:text-base md:text-lg text-[#555] max-w-full md:max-w-[700px] mx-auto mb-8 md:mb-10">
                {data.third_component.image_section.description}
            </p>

            <div className="flex flex-wrap justify-center gap-6 md:gap-8 mb-8 md:mb-10">
                {data.third_component?.images?.map((image, index) =>
                    <div
                        className="gallery-image bg-gray-300 rounded-2xl overflow-hidden
                            w-full 
                            sm:w-[calc(50%-0.75rem)] 
                            md:w-[calc(50%-1rem)] 
                            lg:w-[calc(33.333%-1.334rem)]
                            h-[200px] md:h-[220px]"
                        key={index}
                        onClick={() => setActiveImage(image)}
                    >
                        <img
                            src={image}
                            alt={`Gallery moment ${index + 1}`}
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}
            </div>

            {/* Image Lightbox */}
            {activeImage && (
                <div className="image-lightbox" onClick={() => setActiveImage(null)}>
                    <div className="lightbox-close" onClick={() => setActiveImage(null)}>
                        ✕
                    </div>
                    <img src={activeImage} alt="Full view" onClick={(e) => e.stopPropagation()} />
                </div>
            )}

            {/* Video Grid - Responsive */}
            <div>
                <div className="flex flex-wrap justify-center gap-4 md:gap-5 mb-8 md:mb-10">
                    {data.third_component.videos.map((video, i) => {
                        const videoUrl = typeof video === 'string' ? video : (video?.url || "");
                        return (
                            <div key={i} className="w-full md:w-[calc(50%-0.625rem)]">
                                <VideoThumbnail
                                    url={videoUrl}
                                    onClick={setActiveVideo}
                                    className="h-[200px] md:h-[250px] w-full"
                                    playIconSize='large'
                                />
                            </div>
                        );
                    })}
                </div>

                <VideoPopup
                    url={activeVideo}
                    onClose={() => setActiveVideo(null)}
                />
            </div>

            <a
                href={data.third_component.image_section.youtube_url}
                target="_blank"
                rel="noreferrer"
                className="inline-block w-auto px-8 md:px-10 py-3 md:py-4 no-underline text-sm md:text-base"
                style={redBtn}
            >
                {data.third_component.image_section.button_text}
            </a>
        </section>
    )
}
export default Rewatch

const redBtn = {
    backgroundColor: COLORS.red,
    color: '#fff',
    border: 'none',
    padding: '14px',
    borderRadius: '12px',
    fontWeight: '700',
    cursor: 'pointer',
    fontFamily: FONTS.primary
};
