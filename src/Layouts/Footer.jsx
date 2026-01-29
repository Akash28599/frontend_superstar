import React from "react";
import SocialIcons from "../Components/SocialIcons/SocialIcons";


const FooterLayout = ({ settingsData }) => {
  const addressLines = settingsData?.address?.split("\n") ?? [];
  return (
    <div className="w-full bg-kelloggs-red font-kelloggs text-white">
      {/* Main Content Area */}
      <div className="
        max-w-full sm:max-w-[87.5rem] mx-auto 
        px-4 py-8 xxs:px-5 xxs:py-9 sm:px-6 sm:py-10 tablet:px-12 tablet:py-16 wide:px-20 
        flex flex-col min-[960px]:flex-row 
        justify-between items-center min-[960px]:items-start 
        gap-6 sm:gap-8 min-[960px]:gap-10
      ">
        
        {/* Logo Section */}
        <div className="w-full min-[960px]:w-[25%] flex justify-center min-[960px]:justify-start">
          {settingsData?.logos?.[1]?.url ? (
            <img
              src={settingsData.logos?.[1].url}
              alt={settingsData.sitename}
              className="
                w-[14.625rem] 
                h-auto object-cover 
                rounded-lg 
                bg-transparent
                md:-mt-6 md:-ml-5
              "
            />
          ) : (
            <div className="
              w-[11.25rem] h-[11.25rem] 
              bg-white/20 rounded-lg 
              flex items-center justify-center 
              text-white text-lg
            ">
              No Logo
            </div>
          )}
        </div>

        {/* Links Grid Section */}
        <div className="
            flex flex-col min-[960px]:flex-row flex-1 w-full 
            justify-between gap-10 tablet:gap-4 
            text-center min-[960px]:text-left
        ">
          
          {/* Company Column */}
          <div className="flex flex-col flex-1 gap-2">
            <h3 className="text-[1.25rem] wide:text-[1.375rem] font-bold mb-2">Company</h3>
            <ul className="text-[1rem] wide:text-[1.125rem] leading-[2.2] space-y-1">
              <li className="cursor-pointer hover:underline">About Us</li>
              <li className="cursor-pointer hover:underline">Our Blog</li>
              <li className="cursor-pointer hover:underline">Collaboration</li>
            </ul>
          </div>

          {/* More Info Column */}
          <div className="flex flex-col flex-1 gap-2">
            <h3 className="text-[1.25rem] wide:text-[1.375rem] font-bold mb-2">More Info</h3>
            <ul className="text-[1rem] wide:text-[1.125rem] leading-[2.2] space-y-1">
              <li className="cursor-pointer hover:underline">{settingsData?.contactphone}</li>
              <li className="cursor-pointer hover:underline">Privacy Policy</li>
              <li className="cursor-pointer hover:underline">Sitemap</li>
            </ul>
          </div>

          {/* Location Column */}
          <div className="flex flex-col flex-1 gap-2 text-center min-[960px]:text-left">
            <h3 className="text-[1.25rem] wide:text-[1.375rem] font-bold mb-2">Location</h3>
            <ul className="text-[1rem] wide:text-[1.125rem] leading-[2.2] space-y-1">
              <li>{settingsData?.contactemail ?? "—"}</li>
              <li>{addressLines[0] ?? "—"}</li>
              <li>{addressLines[1] ?? ""}</li>
            </ul>

            {/* Social Icons */}
            <div className="mt-6 flex justify-center min-[960px]:justify-start">
              <SocialIcons siteSettings={settingsData} />
            </div>
          </div>

        </div>
      </div>

      {/* Copyright */}
      <div className="
        bg-kelloggs-red 
        text-center py-6 px-4
        text-[1rem] wide:text-[1.125rem] 
        border-t border-white/20
        font-normal
      ">
        {settingsData?.copyright}
      </div>
    </div>
  );
};

export default FooterLayout;
