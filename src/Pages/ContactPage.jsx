import React from 'react';

const ContactPage = () => {
    return (
        <div className="w-full min-h-[calc(100vh-200px)] bg-[#f9f9f9] flex items-center justify-center p-4 font-kelloggs pt-12 pb-20 relative overflow-hidden">
            
            {/* Main Form Card */}
            <div className="bg-white rounded-[30px] p-8 md:p-12 w-full max-w-[600px] shadow-[0_10px_40px_rgba(0,0,0,0.08)] relative z-10 animate-fade-in-up border border-gray-100">
                <h1 className="text-[2rem] md:text-[2.5rem] text-center text-[#333] font-extrabold mb-8 leading-[1.1]">
                    We would Like to hear from you
                </h1>

                <form className="flex flex-col gap-4 md:gap-5" onSubmit={(e) => e.preventDefault()}>
                    <input 
                        type="text" 
                        placeholder="Name" 
                        className="w-full bg-[#FAFAFA] border border-[#E5E5E5] rounded-[12px] px-5 py-4 text-base outline-none focus:border-kelloggs-red focus:ring-1 focus:ring-kelloggs-red transition-all placeholder:text-[#A0A0A0]"
                    />
                    
                    <input 
                        type="email" 
                        placeholder="Email Address" 
                        className="w-full bg-[#FAFAFA] border border-[#E5E5E5] rounded-[12px] px-5 py-4 text-base outline-none focus:border-kelloggs-red focus:ring-1 focus:ring-kelloggs-red transition-all placeholder:text-[#A0A0A0]"
                    />

                    {/* Added Contact Number Field as requested */}
                    <input 
                        type="tel" 
                        placeholder="Contact Number" 
                        className="w-full bg-[#FAFAFA] border border-[#E5E5E5] rounded-[12px] px-5 py-4 text-base outline-none focus:border-kelloggs-red focus:ring-1 focus:ring-kelloggs-red transition-all placeholder:text-[#A0A0A0]"
                    />

                    <textarea 
                        placeholder="Message" 
                        rows="5"
                        className="w-full bg-[#FAFAFA] border border-[#E5E5E5] rounded-[12px] px-5 py-4 text-base outline-none focus:border-kelloggs-red focus:ring-1 focus:ring-kelloggs-red transition-all resize-none placeholder:text-[#A0A0A0]"
                    ></textarea>

                    <button 
                        className="w-full bg-kelloggs-red text-white font-bold text-lg md:text-xl py-4 rounded-full mt-4 hover:bg-[#d9083d] hover:scale-[1.02] transition-all duration-300 shadow-[0_4px_14px_rgba(246,9,69,0.4)] btn-hover-effect"
                    >
                        Send now
                    </button>
                </form>
            </div>
            
            {/* Background Decorations (Updated for light bg) */}
             <div className="absolute top-[10%] left-[-5%] w-[300px] h-[300px] bg-kelloggs-red/5 rounded-full blur-[100px] pointer-events-none" />
             <div className="absolute bottom-[10%] right-[-5%] w-[400px] h-[400px] bg-kelloggs-gold/20 rounded-full blur-[120px] pointer-events-none" />
        </div>
    );
};

export default ContactPage;
