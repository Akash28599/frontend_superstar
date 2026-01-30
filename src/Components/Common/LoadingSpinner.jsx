import React from 'react';

const LoadingSpinner = () => {
  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-white/80 backdrop-blur-sm transition-all duration-300">
      <div className="relative flex items-center justify-center w-24 h-24">
        
        {/* Outermost Ring - Red */}
        <div className="absolute inset-0 border-4 border-t-kelloggs-red border-r-transparent border-b-kelloggs-red border-l-transparent rounded-full animate-spin"></div>
        
        {/* Middle Ring - Gold (Spins Reverse) */}
        <div 
            className="absolute inset-3 border-4 border-t-kelloggs-gold border-r-transparent border-b-kelloggs-gold border-l-transparent rounded-full"
            style={{ animation: 'spin-reverse 1.5s linear infinite' }}
        ></div>

         {/* Inner Ring - Reddish Pink (Brand Color) */}
        <div 
             className="absolute inset-6 border-4 border-t-[#F60945] border-r-transparent border-b-[#F60945] border-l-transparent rounded-full animate-spin"
             style={{ animationDuration: '2s' }}
        ></div>

        {/* Center Logo/Icon */}
        <div className="absolute font-kelloggs text-kelloggs-red font-bold text-2xl animate-pulse pb-1">K</div>

         <style>{`
            @keyframes spin-reverse {
                from { transform: rotate(0deg); }
                to { transform: rotate(-360deg); }
            }
         `}</style>
      </div>
    </div>
  );
};

export default LoadingSpinner;
