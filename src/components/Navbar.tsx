import { useEffect } from 'react';
import { Search } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUiStore } from '../store/uiStore';
import { useIsScrolled } from '../hooks/useIsScrolled';

export default function Navbar() {
  const { isMobileMenuOpen, setMobileMenuOpen, setSearchOpen } = useUiStore();
  const isScrolled = useIsScrolled(16);
  const navigate = useNavigate();
  const location = useLocation();

  const goHome = () => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      <nav className={`navbar navbar--vault ${isScrolled ? 'navbar--scrolled' : 'navbar--solid'}`}>
        <div className="navbar__inner">
          {/* Logo */}
          <button type="button" className="navbar__logo" onClick={goHome}>
            CLAVIS
          </button>

          {/* Right Actions (Desktop) */}
          <div className="navbar__right">
            <button
              type="button"
              className="navbar__search-pill"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
            >
              <Search />
              <span>Search courses, keywords…</span>
              <kbd className="navbar__kbd">⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('/admin');
              }}
              className="navbar__admin-pill"
            >
              Admin
            </button>
          </div>

          {/* Mobile Quick Actions */}
          <div className="navbar__mobile-actions">
            <button
              type="button"
              className="navbar__icon-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Search courses"
            >
              <Search size={18} />
            </button>
            <button
              type="button"
              className={`navbar__hamburger ${isMobileMenuOpen ? 'navbar__hamburger--open' : ''}`}
              onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div className={`mobile-menu ${isMobileMenuOpen ? 'mobile-menu--open' : ''}`}>
        <button type="button" onClick={goHome} className="mobile-menu__link">
          Courses
        </button>
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            setSearchOpen(true);
          }}
          className="mobile-menu__link mobile-menu__link--cyan"
        >
          <Search size={18} /> Search Vault
        </button>
        <div className="mobile-menu__divider"></div>
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            navigate('/admin');
          }}
          className="mobile-menu__link mobile-menu__link--gold"
        >
          Admin Panel
        </button>
      </div>
    </>
  );
}
