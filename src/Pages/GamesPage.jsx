import React from 'react';
import { COLORS } from '../common/config';

const GamesPage = () => {
    return (
        <div className="min-h-screen bg-white pt-[120px] pb-20 px-4 flex items-center justify-center relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-[20%] left-[10%] w-24 h-24 rounded-full bg-kelloggs-gold opacity-20 blur-xl animate-pulse"></div>
            <div className="absolute bottom-[20%] right-[10%] w-32 h-32 rounded-full bg-kelloggs-red opacity-10 blur-xl animate-pulse" style={{ animationDelay: '1s' }}></div>

            <div className="max-w-2xl w-full mx-auto text-center relative z-10">
                <div className="bg-white rounded-[30px] p-8 md:p-12 shadow-[0_10px_40px_rgba(246,9,69,0.1)] border-2 border-orange-50">
                    <div className="w-20 h-20 md:w-24 md:h-24 mx-auto mb-6 bg-orange-50 rounded-full flex items-center justify-center">
                        <svg className="w-10 h-10 md:w-12 md:h-12 text-kelloggs-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-kelloggs text-kelloggs-red mb-6 animate-bounce-slow">
                        Coming Soon!
                    </h1>
                    
                    <p className="text-lg md:text-xl text-gray-600 mb-8 leading-relaxed font-medium">
                        Get ready for an adventure! We're building exciting games explicitly for the Kellogg's Superstars. 
                        Stay tuned for fun challenges and rewards.
                    </p>

                    <div className="inline-block px-6 py-2 rounded-full bg-orange-100 text-kelloggs-red font-bold text-sm tracking-wide uppercase">
                        Launch Pending
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GamesPage;
