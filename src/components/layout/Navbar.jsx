import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { NAV_LINKS, SITE } from '../../data/site';
import {
  smoothScrollToElement,
  smoothScrollToY,
  usePageTransitionNavigate,
} from '../../hooks/useDocumentTitle';
import { Button } from '../ui';
import { BrandLogo } from './BrandLogo';

/**
 * Sticky 64px site header with desktop links, active accent underline,
 * eased logo-scroll-to-top, and an accessible mobile menu with focus trapping.
 */
export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const location = useLocation();
  const routerNavigate = useNavigate();
  const transitionNavigate = usePageTransitionNavigate();
  const navigateWithTransition = transitionNavigate || routerNavigate;

  const headerRef = useRef(null);
  const toggleBtnRef = useRef(null);
  const firstMobileLinkRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (location.pathname.startsWith('/work')) {
      setActiveSection('work');
      return undefined;
    }

    if (location.pathname !== '/') {
      setActiveSection('');
      return undefined;
    }

    if (location.hash) {
      setActiveSection(location.hash.replace('#', ''));
    }

    const sectionIds = NAV_LINKS.map((item) => item.sectionId);
    const elements = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-96px 0px -55% 0px',
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!menuOpen) {
      return undefined;
    }

    const focusTimer = window.setTimeout(() => {
      firstMobileLinkRef.current?.focus();
    }, 0);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        toggleBtnRef.current?.focus();
        return;
      }

      if (event.key !== 'Tab' || !headerRef.current) {
        return;
      }

      const focusable = Array.from(
        headerRef.current.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);

      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleLogoClick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    setMenuOpen(false);

    if (location.pathname === '/') {
      if (location.hash) {
        routerNavigate('/', { replace: true });
      }
      smoothScrollToY(0);
    } else {
      navigateWithTransition('/');
    }
  };

  const handleAnchorClick = (event, href, sectionId) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    setMenuOpen(false);

    if (location.pathname === '/') {
      if (location.hash !== `#${sectionId}`) {
        window.history.replaceState(null, '', href);
      }
      setActiveSection(sectionId);
      smoothScrollToElement(sectionId);
    } else {
      navigateWithTransition(href);
    }
  };

  return (
    <header ref={headerRef} className="sticky top-0 z-40 w-full bg-bg border-b border-border">
      <div className="mx-auto w-full max-w-[var(--nav-container-max)] px-4 sm:px-5 lg:px-6 h-header flex items-center justify-between gap-3">
        <Link
          to="/"
          onClick={handleLogoClick}
          aria-label={`${SITE.name} home`}
          className="inline-flex items-center shrink-0 min-h-[44px] py-1 rounded-sm"
        >
          <BrandLogo />
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-4">
          <ul className="flex items-center gap-1.5 xl:gap-2.5">
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.sectionId;
              return (
                <li key={item.sectionId}>
                  <Link
                    to={item.href}
                    onClick={(event) => handleAnchorClick(event, item.href, item.sectionId)}
                    className={`inline-flex items-center justify-center min-w-[44px] px-2.5 h-header text-sm font-medium whitespace-nowrap border-b-2 transition-colors duration-ui ${
                      isActive
                        ? 'text-ink border-accent'
                        : 'text-ink-muted border-transparent hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Button
            as={Link}
            to="/#contact"
            variant="primary"
            onClick={(event) => handleAnchorClick(event, '/#contact', 'contact')}
            className="whitespace-nowrap shrink-0"
          >
            Start a project
          </Button>
        </nav>

        <button
          ref={toggleBtnRef}
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-menu"
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-button border border-border bg-bg text-ink hover:border-ink/40 transition-colors duration-ui"
        >
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      {menuOpen && (
        <div id="mobile-nav-menu" className="lg:hidden border-t border-border bg-bg">
          <div className="mx-auto w-full max-w-[var(--nav-container-max)] px-4 sm:px-5 py-4">
            <nav aria-label="Mobile navigation">
              <ul className="flex flex-col gap-1">
                {NAV_LINKS.map((item, index) => {
                  const isActive = activeSection === item.sectionId;
                  return (
                    <li key={item.sectionId}>
                      <Link
                        ref={index === 0 ? firstMobileLinkRef : undefined}
                        to={item.href}
                        onClick={(event) => handleAnchorClick(event, item.href, item.sectionId)}
                        className={`flex items-center min-h-[44px] px-3 rounded-button text-base font-medium border-l-2 transition-colors duration-ui ${
                          isActive
                            ? 'text-ink border-accent bg-bg-soft'
                            : 'text-ink-muted border-transparent hover:text-ink hover:bg-bg-soft'
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-4 pt-4 border-t border-border">
                <Button
                  as={Link}
                  to="/#contact"
                  variant="primary"
                  onClick={(event) => handleAnchorClick(event, '/#contact', 'contact')}
                  className="w-full"
                >
                  Start a project
                </Button>
              </div>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
