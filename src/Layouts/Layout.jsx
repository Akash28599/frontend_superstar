import React, { useEffect } from 'react';
import HomePage from '../Pages/HomePage';
import ScholarshipPage from '../Pages/ScholarshipPage';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import QuizPage from '../Pages/QuizPage';
import { PastWinners } from '../Pages/PastWinners/PastWinners';
import ExamPage from '../Components/QuizRegistration/ExamPage';
import Instructions from '../Components/QuizRegistration/Instructions';
import ThankYou from '../Components/QuizRegistration/ThankYou';
import ClubPage from '../Pages/ClubPage';
import GamesPage from '../Pages/GamesPage';
import StoriesBlogs from '../Components/StoriesBlogs/StoriesBlogs';
import BlogDetail from '../Components/StoriesBlogs/BlogDetail';
import Navbar from './Navbar';
import FooterLayout from './Footer';

import ContactPage from '../Pages/ContactPage';
import QuizAdminLogin from '../Pages/QuizAdmin/QuizAdminLogin';
import QuizAdminPage from '../Pages/QuizAdmin/QuizAdminPage';
import AdminProtectedRoute from './AdminProtectedRoute';
import EditSlotPage from '../Pages/QuizAdmin/EditSlotPage';
import WaitlistAdminPage from '../Pages/WaitlistAdmin/WaitlistAdminPage';
import ScholarshipAdminPage from '../Pages/ScholarshipAdmin/ScholarshipAdminPage';
import StudentProtectedRoute from './StudentProtectedRoute';

export function LayoutComponent({ settingsData, dpr }) {
  const location = useLocation();
  const hidePathsNav = ['/past-winners', '/student-register', '/exam-page', '/instructions','/edit-slot']
  const hideNavbar = hidePathsNav.includes(location.pathname);
  const hidePathsFooter = ['/exam-page', '/instructions']
  const hideFooter = hidePathsFooter.includes(location.pathname);
  const isClubPage = location.pathname === '/club';
  const isHomePage = location.pathname === '/';

  const isRedHeader = location.pathname.startsWith('/stories') || location.pathname.startsWith('/blog') || isHomePage || location.pathname.startsWith('/games') || location.pathname === '/contact' || location.pathname.startsWith('/quiz/admin') || location.pathname.startsWith('/scholarship/admin');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <>
      {!hideNavbar && (
        <div style={{
          backgroundColor: isHomePage ? 'transparent' : '#F60945',
          minHeight: isClubPage ? '110px' : (isRedHeader ? '185px' : '0px'),
          height: 'auto',
          paddingBottom: isClubPage ? '20px' : (isRedHeader ? '15px' : '0px'),
          paddingTop: '10px',
          transition: 'all 0.3s ease',
          overflow: 'visible',
          position: isHomePage ? 'absolute' : 'relative',
          width: '100%',
          zIndex: 9999,
          opacity: 1,
        }} className="pl-0 lg:pl-[180px]">
          <Navbar />

          {settingsData?.logos?.[0]?.url && (
            <div className="
                absolute top-0 
                left-[2%] xxs:left-[2%] sm:left-[3%] md:left-[3%] tablet:left-[5%]
                z-[100000]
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
                src={settingsData.logos[0].url}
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
        </div>
      )}

      <Routes>
        <Route path='/' element={<HomePage dpr={dpr} />} />
        <Route path='/scholarship' element={<ScholarshipPage settingsData={settingsData} />} />
        <Route path='/club' element={<ClubPage />} />
        <Route path='/games' element={<GamesPage />} />
        <Route path='/quiz' element={<QuizPage />} />
        <Route path='/past-winners' element={<PastWinners />} />
        
        <Route element={<StudentProtectedRoute fallback="/quiz"><Outlet /></StudentProtectedRoute>}>
            <Route path='/instructions' element={<Instructions />} />
            <Route path='/exam-page' element={<ExamPage />} />
        </Route>

        <Route path='/thank-you' element={<ThankYou />} />
        <Route path='/stories' element={<StoriesBlogs type="stories" />} />
        <Route path='/stories/:id' element={<BlogDetail siteSettings={settingsData} />} />
        <Route path='/blog' element={<StoriesBlogs type="blogs" />} />
        <Route path='/blog/:id' element={<BlogDetail siteSettings={settingsData} />} />
        <Route path='/contact' element={<ContactPage />} />
        <Route path='/quiz/admin/auth' element={<QuizAdminLogin />} />


        <Route
          element={
            <AdminProtectedRoute fallback="/quiz/admin/auth">
              <Outlet />
            </AdminProtectedRoute>
          }
        >
          <Route path="/quiz/admin" element={<QuizAdminPage />} />
          <Route path="/quiz/admin/waitlist" element={<WaitlistAdminPage />} />
          <Route path="/scholarship/admin" element={<ScholarshipAdminPage />} />
        </Route>


        <Route path="/edit-slot" element={<EditSlotPage />} />
      </Routes>
      {!hideFooter && (
        <FooterLayout settingsData={settingsData} />
      )}

    </>
  );
}
