import React from 'react';

const LoadingSpinner = () => {
  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-white/60 backdrop-blur-sm transition-all duration-300">
      <div className="relative flex items-center justify-center">
        <div className="w-20 h-20 border-4 border-kelloggs-red/20 border-t-kelloggs-red rounded-full animate-spin"></div>
        
        <div 
            className="absolute w-12 h-12 border-4 border-kelloggs-gold/20 border-b-kelloggs-gold rounded-full" 
            style={{ animation: 'spin-reverse 1.5s linear infinite' }}
        ></div>
        
         <div className="absolute w-3 h-3 bg-kelloggs-red rounded-full animate-pulse"></div>
         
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
