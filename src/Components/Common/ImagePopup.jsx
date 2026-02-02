import {IoCloseSharp} from "react-icons/io5";

const ImagePopup = ({activeImage,setActiveImage}) => {
  return (
    <>
                {activeImage && (
                    <div className="image-lightbox" onClick={() => setActiveImage(null)}>
                        <div className="lightbox-close" onClick={() => setActiveImage(null)}>
                            <IoCloseSharp />
                        </div>
                        <img src={activeImage} alt="Full view" onClick={(e) => e.stopPropagation()} />
                    </div>
                )}
    </>
  )
}

export default ImagePopup
