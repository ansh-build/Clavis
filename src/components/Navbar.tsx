import { Search } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUiStore } from '../store/uiStore';
import { useScrollProgress } from '../hooks/useScrollProgress';

export default function Navbar() {
  const { 
    isMobileMenuOpen, 
    setMobileMenuOpen,
    setSearchOpen 
  } = useUiStore();
  
  // Use scroll progress to toggle navbar background
  const scrollProgress = useScrollProgress();
  const isScrolled = scrollProgress > 0.05;

  const navigate = useNavigate();
  const location = useLocation();

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    
    if (location.pathname !== '/') {
      navigate('/');
      // Wait for React to render the homepage before scrolling
      setTimeout(() => scrollToElement(id), 100);
    } else {
      scrollToElement(id);
    }
  };

  const scrollToElement = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const navHeight = 64;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navHeight;
  
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };

  return (
    <>
      <nav className={`navbar ${isScrolled ? 'navbar--scrolled' : 'navbar--transparent'}`}>
        <div className="navbar__inner">
          {/* Logo */}
          <div className="navbar__logo" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            CLAVIS
          </div>

          {/* Desktop Links */}
          <div className="navbar__links">
            <button onClick={() => handleNavClick('vault')} className="navbar__link">Vault</button>
            <button onClick={() => handleNavClick('courses')} className="navbar__link">Courses</button>
            <button onClick={() => handleNavClick('paths')} className="navbar__link">Paths</button>
          </div>

          {/* Desktop Right Actions */}
          <div className="navbar__right">
            <button className="navbar__search-pill" onClick={() => setSearchOpen(true)}>
              <Search />
              <span>Search courses...</span>
              <kbd style={{ fontSize: '10px', opacity: 0.5, border: '1px solid rgba(255,255,255,0.2)', padding: '1px 4px', borderRadius: '4px', marginLeft: '4px' }}>⌘K</kbd>
            </button>
            <button onClick={() => { setMobileMenuOpen(false); navigate('/admin'); }} className="navbar__login-btn">
              Log in
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button 
            className={`navbar__hamburger ${isMobileMenuOpen ? 'navbar__hamburger--open' : ''}`}
            onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <span></span>
            <span></span>
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div className={`mobile-menu ${isMobileMenuOpen ? 'mobile-menu--open' : ''}`}>
        <button onClick={() => handleNavClick('vault')} className="mobile-menu__link">Vault</button>
        <button onClick={() => handleNavClick('courses')} className="mobile-menu__link">Courses</button>
        <button onClick={() => handleNavClick('paths')} className="mobile-menu__link">Paths</button>
        <div className="mobile-menu__divider"></div>
        <button onClick={() => setSearchOpen(true)} className="mobile-menu__link text-cyan" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Search size={20} /> Search
        </button>
        <button onClick={() => { setMobileMenuOpen(false); navigate('/admin'); }} className="mobile-menu__link text-gold">Log in</button>
      </div>
    </>
  );
}
