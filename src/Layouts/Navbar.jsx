import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { constants } from '../Utils/constants';
import { API_CONFIG } from '../common/config';
import './Navbar.css';

const FALLBACK_MENU = [
  { id: 1, label: 'Home', route: '/', isButton: false },
  { id: 2, label: 'Scholarship', route: '/scholarship', isButton: false },
  { id: 3, label: 'Stories', route: '/stories', isButton: false },
  { id: 4, label: 'Club', route: '/club', isButton: false },
  { id: 5, label: 'Games', route: '/games', isButton: false },
  { id: 6, label: 'Winners', route: '/past-winners', isButton: false },
];

const Navbar = ({ customStyle = {} }) => {
  const [menu, setMenu] = useState(FALLBACK_MENU); // Initialize with Fallback
  const [loading, setLoading] = useState(true);
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.classList.add('menu-open');
    } else {
      document.body.classList.remove('menu-open');
    }
    return () => document.body.classList.remove('menu-open');
  }, [mobileMenuOpen]);

  const isMobile = screenWidth < 960;
  const isVerySmall = screenWidth < 480; 
  const isConstrained = screenWidth >= 1200 && screenWidth < 1450;
  
  // Specific laptop ranges
  const isCompactDesktop = screenWidth >= 960 && screenWidth < 1300;

  useEffect(() => {
    fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.NAVBAR}`)
      .then(res => res.json())
      .then(data => {
        if (data.data && data.data[0] && data.data[0].menu) {
          setMenu(data.data[0].menu);
        }
        setLoading(false);
      })
      .catch(err => {
        console.warn('Using fallback navbar due to error:', err);
        setLoading(false);
      });
  }, []);

  const navbarStyle = {
    position: 'relative',
    top: isMobile ? '10px' : '25px',
    left: isMobile ? 'auto' : '50%',
    marginLeft: isMobile ? 'auto' : '0',
    marginRight: isMobile ? '16px' : '0',
    transform: isMobile ? 'none' : 'translateX(-50%)',
    background: 'white',
    padding: isMobile ? '12px 16px' : isCompactDesktop ? '8px 16px' : isConstrained ? '10px 20px' : '12px 28px',
    height: 'auto',
    minHeight: isMobile ? '48px' : isCompactDesktop ? '40px' : isConstrained ? '44px' : '50px',
    borderRadius: '30px',
    boxShadow: '0 6px 25px rgba(0,0,0,0.08)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'nowrap', // Key Rule 1: Never wrap
    gap: isMobile ? '0' : isCompactDesktop ? '5px' : isConstrained ? '10px' : '20px',
    zIndex: 99999,
    backdropFilter: 'blur(10px)',
    width: 'fit-content', 
    maxWidth: isMobile ? '95vw' : '98vw', 
    transition: 'all 0.3s ease',
    paddingLeft: isMobile ? '16px' : isCompactDesktop ? '16px' : isConstrained ? '24px' : '40px',
    paddingRight: isMobile ? '16px' : isCompactDesktop ? '16px' : isConstrained ? '24px' : '40px',
    flexDirection: isMobile ? 'column' : 'row',
    marginBottom: '0',
    overflow: 'visible', // Changed to visible for Overlay to work if child, though fixed treats viewport
    ...customStyle
  };

  const navItemStyle = {
    fontFamily: "'Kellogg's Sans', sans-serif",
    fontWeight: 400,
    fontSize: isVerySmall ? '12px' : isMobile ? '14px' : isCompactDesktop ? '11px' : isConstrained ? '13px' : '16px',
    lineHeight: '100%',
    letterSpacing: '0%',
    color: '#807D7E',
    textDecoration: 'none',
    whiteSpace: 'nowrap', // Key Rule 5: No wrapping
    padding: isMobile ? '10px 16px' : isCompactDesktop ? '5px 8px' : isConstrained ? '6px 10px' : '8px 14px',
    borderRadius: '16px',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
    backgroundColor: 'transparent',
    width: isMobile ? '100%' : 'auto',
    textAlign: isMobile ? 'center' : 'left',
    // Golden Rules for Text
    minWidth: 0,              // Key Rule 4
    overflow: 'hidden',       // Key Rule 5
    textOverflow: 'ellipsis', // Key Rule 5
    flexShrink: 1,            // Allow text to shrink so truncation happens
  };

  const activeItemStyle = {
    ...navItemStyle,
    fontWeight: 700,
    color: '#000000',
  };

  const ButtonStyle = {
    fontFamily: "'Kellogg's Sans', sans-serif",
    fontWeight: 700,
    fontSize: isVerySmall ? '12px' : isMobile ? '14px' : isCompactDesktop ? '11px' : isConstrained ? '13px' : '14px',
    lineHeight: '100%',
    letterSpacing: '0%',
    textDecoration: 'none',
    padding: isMobile ? '10px 20px' : isCompactDesktop ? '6px 10px' : isConstrained ? '7px 14px' : '9px 18px',
    borderRadius: isCompactDesktop ? '14px' : '18px',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
    width: isMobile ? '100%' : 'auto',
    textAlign: 'center',
    flexShrink: 0, // Key Rule 6: Buttons/Icons never shrink
  };

  const ActiveButtonStyle = {
    ...ButtonStyle,
  };

  const hamburgerStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    cursor: 'pointer',
    padding: '8px',
  };

  const hamburgerLineStyle = {
    width: '24px',
    height: '3px',
    backgroundColor: constants.red,
    borderRadius: '2px',
    transition: 'all 0.3s ease',
  };
if(loading) return(<nav style={navbarStyle}>loading...</nav>)
  return (
    <>
      <nav style={navbarStyle}>
        {isMobile ? (
          <>
            {/* Hamburger menu centered */}
            <div 
              style={{
                ...hamburgerStyle,
                alignSelf: 'center',
                margin: '0 auto',
              }}
              onClick={() => setMobileMenuOpen(true)}
            >
              <div style={hamburgerLineStyle}></div>
              <div style={hamburgerLineStyle}></div>
              <div style={hamburgerLineStyle}></div>
            </div>
          </>
        ) : (
          menu.map((item) => (
            <NavLink
              key={item.id}
              to={item.route}
              className={({ isActive }) => item.isButton ? "btn-hover-effect" : ""}
              style={({ isActive }) =>
                isActive
                  ? item.isButton
                    ? ActiveButtonStyle
                    : activeItemStyle
                  : item.isButton
                    ? ButtonStyle
                    : navItemStyle
              }
            >
              {item.label}
            </NavLink>
          ))
        )}
      </nav>

      {/* Full Screen Overlay Portal */}
      <div className={`mobile-menu-overlay ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-menu-header">
           <div className="close-btn" onClick={() => setMobileMenuOpen(false)}>
              <span className="close-icon">✕</span>
           </div>
        </div>
        
        <div className="mobile-menu-links-container">
          {menu.map((item) => (
            <NavLink
              key={item.id}
              to={item.route}
              className={`mobile-nav-item ${item.isButton || item.label === 'Contact' ? 'highlight' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </div>
    </>
  );
};

export default Navbar;