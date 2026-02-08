import { useEffect } from 'react';
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle } from 'react-icons/fa';
import { IoCloseSharp } from "react-icons/io5";

const MessageModal = ({ isOpen, onClose, title, message, type = 'success' }) => {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
             document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    const getIcon = () => {
        switch (type) {
            case 'error': return <FaExclamationCircle className="text-red-500 text-5xl mb-4" />;
            case 'info': return <FaInfoCircle className="text-blue-500 text-5xl mb-4" />;
            default: return <FaCheckCircle className="text-green-500 text-5xl mb-4" />;
        }
    };

    return (
        <div 
            className="fixed inset-0 z-[100001] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity duration-300"
            onClick={onClose}
        >
            <div 
                className="bg-white rounded-3xl shadow-2xl w-full max-w-sm sm:max-w-md p-8 relative transform transition-all duration-300 scale-100 flex flex-col items-center text-center"
                onClick={(e) => e.stopPropagation()}
            >
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100"
                >
                    <IoCloseSharp size={24}/>
                </button>

                {getIcon()}

                <h3 className="text-2xl font-bold text-gray-800 mb-2 font-kelloggs text-kelloggs-red">
                    {title}
                </h3>
                
                <p className="text-gray-600 text-lg mb-6 leading-relaxed">
                    {message}
                </p>

                <button
                    onClick={onClose}
                    className="btn-hover-effect px-8 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all text-white w-full sm:w-auto min-w-[140px]"
                >
                    OK
                </button>
            </div>
        </div>
    );
};

export default MessageModal;
