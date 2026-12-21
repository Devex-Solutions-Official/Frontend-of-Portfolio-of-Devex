import { useId, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Facebook, Github, Linkedin } from 'lucide-react';
import { FOOTER_COMPANY_LINKS, SITE } from '../../data/site';
import {
  smoothScrollToElement,
  smoothScrollToY,
  usePageTransitionNavigate,
} from '../../hooks/useDocumentTitle';
import { BrandLogo } from './BrandLogo';
import { useSiteContent } from '../../context/ContentContext';
import { safeEmailAddress, safeExternalUrl, safeTelephoneHref } from '../../utils/urls';

/**
 * Site footer in a calm three-column desktop layout matching navbar container width,
 * with single-open mobile accordions (< 768px) and an unclipped watermark wordmark.
 */
export function Footer() {
  const { content } = useSiteContent();
  const email = safeEmailAddress(content.contactEmail) || SITE.email;
  const phone = content.contactPhone || SITE.phone;
  const phoneHref = safeTelephoneHref(content.contactPhoneHref) || SITE.phoneHref;
  const city = content.contactLocation || SITE.city;
  const [openAccordion, setOpenAccordion] = useState(null);
  const currentYear = new Date().getFullYear();
  const location = useLocation();
  const routerNavigate = useNavigate();
  const transitionNavigate = usePageTransitionNavigate();
  const navigateWithTransition = transitionNavigate || routerNavigate;
  const footerId = useId();

  const socialItems = [
    {
      label: 'Devex Solutions on Facebook',
      href: safeExternalUrl(content.contactFacebook) || SITE.socials.facebook,
      icon: Facebook,
    },
    {
      label: 'Devex Solutions on LinkedIn',
      href: safeExternalUrl(content.contactLinkedin) || SITE.socials.linkedin,
      icon: Linkedin,
    },
    {
      label: 'Devex Solutions on GitHub',
      href: safeExternalUrl(content.contactGithub) || SITE.socials.github,
      icon: Github,
    },
    // TODO: Add Instagram icon and link when SITE.socials.instagram is available.
  ];

  const handleLogoClick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    if (location.pathname === '/') {
      if (location.hash) {
        routerNavigate('/', { replace: true });
      }
      smoothScrollToY(0);
    } else {
      navigateWithTransition('/');
    }
  };

  const handleCompanyClick = (event, href) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    const sectionId = href.replace('/#', '');
    event.preventDefault();
    if (location.pathname === '/') {
      window.history.replaceState(null, '', href);
      smoothScrollToElement(sectionId);
    } else {
      navigateWithTransition(href);
    }
  };

  const handlePrivacyClick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    navigateWithTransition('/privacy');
  };

  const companyPanelId = `${footerId}-company-panel`;
  const contactPanelId = `${footerId}-contact-panel`;
  const isCompanyOpen = openAccordion === 'company';
  const isContactOpen = openAccordion === 'contact';

  return (
    <footer className="relative bg-bg border-t border-border">
      <div className="relative z-10 mx-auto w-full max-w-[var(--nav-container-max)] px-4 sm:px-5 lg:px-6 pt-12 md:pt-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-8 text-left items-start">
          {/* Brand Block (Always Visible Top Left) */}
          <div className="md:col-span-5">
            <Link
              to="/"
              onClick={handleLogoClick}
              aria-label={`${SITE.name} home`}
              className="inline-flex items-start min-h-[44px] rounded-sm"
            >
              <BrandLogo variant="footer" />
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted max-w-sm">{SITE.tagline}</p>
            <div className="flex items-center gap-2 mt-4">
              {socialItems.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="inline-flex items-center justify-center w-11 h-11 rounded-button border border-border bg-bg text-ink hover:border-accent hover:text-accent transition-colors duration-ui"
                >
                  <Icon size={20} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Mobile Accordions (< 768px) */}
          <div className="md:hidden w-[calc(100%-60px)] sm:w-full border-y border-border divide-y divide-border">
            <div>
              <button
                type="button"
                aria-expanded={isCompanyOpen}
                aria-controls={companyPanelId}
                onClick={() => setOpenAccordion((prev) => (prev === 'company' ? null : 'company'))}
                className="w-full min-h-[48px] py-3 flex items-center justify-between gap-3 text-left font-mono text-xs font-medium uppercase tracking-wider text-ink"
              >
                <span>Company</span>
                <ChevronDown
                  size={18}
                  aria-hidden="true"
                  className={`text-ink-muted transition-transform duration-[250ms] ease-out motion-reduce:transition-none ${isCompanyOpen ? 'rotate-180 text-accent' : ''
                    }`}
                />
              </button>
              <div
                id={companyPanelId}
                aria-hidden={!isCompanyOpen}
                className={`grid transition-[grid-template-rows,opacity,visibility] duration-[250ms] ease-out motion-reduce:transition-none ${isCompanyOpen
                  ? 'grid-rows-[1fr] opacity-100 visible'
                  : 'grid-rows-[0fr] opacity-0 invisible'
                  }`}
              >
                <div className="overflow-hidden">
                  <ul className="divide-y divide-border/70 border-t border-border/70 text-sm text-ink-muted">
                    {FOOTER_COMPANY_LINKS.map((item) => (
                      <li key={item.href}>
                        <Link
                          to={item.href}
                          tabIndex={isCompanyOpen ? 0 : -1}
                          onClick={(event) => handleCompanyClick(event, item.href)}
                          className="flex items-center min-h-[44px] py-2 hover:text-accent transition-colors duration-ui"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div>
              <button
                type="button"
                aria-expanded={isContactOpen}
                aria-controls={contactPanelId}
                onClick={() => setOpenAccordion((prev) => (prev === 'contact' ? null : 'contact'))}
                className="w-full min-h-[48px] py-3 flex items-center justify-between gap-3 text-left font-mono text-xs font-medium uppercase tracking-wider text-ink"
              >
                <span>Contact</span>
                <ChevronDown
                  size={18}
                  aria-hidden="true"
                  className={`text-ink-muted transition-transform duration-[250ms] ease-out motion-reduce:transition-none ${isContactOpen ? 'rotate-180 text-accent' : ''
                    }`}
                />
              </button>
              <div
                id={contactPanelId}
                aria-hidden={!isContactOpen}
                className={`grid transition-[grid-template-rows,opacity,visibility] duration-[250ms] ease-out motion-reduce:transition-none ${isContactOpen
                  ? 'grid-rows-[1fr] opacity-100 visible'
                  : 'grid-rows-[0fr] opacity-0 invisible'
                  }`}
              >
                <div className="overflow-hidden">
                  <ul className="divide-y divide-border/70 border-t border-border/70 text-sm text-ink-muted">
                    <li>
                      <a
                        href={`mailto:${email}`}
                        tabIndex={isContactOpen ? 0 : -1}
                        className="flex items-center min-h-[44px] py-2 break-all hover:text-accent transition-colors duration-ui"
                      >
                        {email}
                      </a>
                    </li>
                    <li>
                      <a
                        href={phoneHref}
                        tabIndex={isContactOpen ? 0 : -1}
                        className="flex items-center min-h-[44px] py-2 hover:text-accent transition-colors duration-ui"
                      >
                        {phone}
                      </a>
                    </li>
                    <li className="py-3 text-ink-muted">{city}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop Company & Contact Columns (>= 768px) */}
          <div className="hidden md:block md:col-span-3 space-y-2">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-ink">
              Company
            </p>
            <ul className="space-y-0 text-sm text-ink-muted">
              {FOOTER_COMPANY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    onClick={(event) => handleCompanyClick(event, item.href)}
                    className="inline-flex items-center min-h-[44px] min-w-[44px] hover:text-accent transition-colors duration-ui"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="hidden md:block md:col-span-4 space-y-2">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-ink">
              Contact
            </p>
            <ul className="space-y-0 text-sm text-ink-muted">
              <li>
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center min-h-[44px] break-all hover:text-accent transition-colors duration-ui"
                >
                  {email}
                </a>
              </li>
              <li>
                <a
                  href={phoneHref}
                  className="inline-flex items-center min-h-[44px] hover:text-accent transition-colors duration-ui"
                >
                  {phone}
                </a>
              </li>
              <li className="py-2.5 text-ink-muted">{city}</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-muted">
          <p>
            &copy; {currentYear} {SITE.name}. All rights reserved.
          </p>
          <Link
            to="/privacy"
            onClick={handlePrivacyClick}
            className="inline-flex items-center min-h-[44px] min-w-[44px] hover:text-accent transition-colors duration-ui"
          >
            Privacy Policy
          </Link>
        </div>
      </div>

      {/* Unclipped Decorative Background Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none mx-auto w-full  px-4 sm:px-5 lg:px-6 "
      >
        <svg
          viewBox="0 0 1000 245"
          className="w-full h-auto block overflow-visible"
          aria-hidden="true"
          focusable="false"
        >
          <text
            x="500"
            y="250"
            textAnchor="middle"
            fill="#E3E9F3"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            fontSize="235"
            fontWeight="800"
            letterSpacing="-5"
          >
            {SITE.shortName}
          </text>
        </svg>
      </div>
    </footer>
  );
}
