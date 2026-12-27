import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { SITE } from '../data/site.js';
import { localizeField } from '../utils/i18n.js';
import { ClocktowerIcon, MenuIcon, OpenBookMark } from './EditorialIcons.jsx';

const NAV_ITEMS = [
  { to: '/', key: 'home', end: true },
  { to: '/about', key: 'author' },
  {
    key: 'literature',
    items: [
      { to: '/stories', key: 'stories', end: true },
      { to: '/stories?tab=books', key: 'books', end: true },
      { to: '/audiobooks', key: 'audiobooks', end: true },
    ],
  },
  {
    key: 'mediaPresence',
    items: [
      { to: '/interviews', key: 'interviews', end: true },
      { to: '/paper-publications', key: 'paperPublications', end: true },
      { to: '/youtube-links', key: 'youtubeLinks', end: true },
    ],
  },
  { to: '/gallery', key: 'gallery', end: true },
  { to: '/contact', key: 'contact', end: true },
];

const FONT_SCALE_OPTIONS = [
  { key: 'sm', label: 'A-' },
  { key: 'md', label: 'A' },
  { key: 'lg', label: 'A+' },
];

function FontSizeControls({ fontScale, setFontScale, ui, className }) {
  return (
    <div className={`font-scale-controls ${className}`} role="group" aria-label={ui.controls.fontSizeLabel}>
      {FONT_SCALE_OPTIONS.map((option) => (
        <button
          key={option.key}
          type="button"
          className={`font-scale-btn ${fontScale === option.key ? 'is-active' : ''}`}
          aria-pressed={fontScale === option.key}
          onClick={() => setFontScale(option.key)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Layout({ children }) {
  const { theme, toggleTheme, lang, toggleLang, fontScale, setFontScale, scrollToTop, ui } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const desktopNavRef = useRef(null);
  const { pathname, search, hash } = useLocation();
  const isDark = theme === 'dark';
  const activeTab = new URLSearchParams(search).get('tab');

  const isItemActive = (item, isActive) => {
    if (item.key === 'stories') {
      return pathname === '/stories' && activeTab !== 'books' && activeTab !== 'watch-listen';
    }
    if (item.key === 'books') return pathname === '/stories' && activeTab === 'books';
    if (item.key === 'interviews') {
      return (
        pathname === '/interviews' ||
        (pathname === '/stories' && activeTab === 'watch-listen' && hash === '#interviews')
      );
    }
    if (item.key === 'audiobooks') {
      return (
        pathname === '/audiobooks' ||
        (pathname === '/stories' && activeTab === 'watch-listen' && hash === '#audiobooks')
      );
    }
    return isActive;
  };

  useEffect(() => {
    setMenuOpen(false);
    desktopNavRef.current
      ?.querySelectorAll('details[open]')
      .forEach((details) => {
        details.open = false;
      });
  }, [pathname, search]);

  useEffect(() => {
    scrollToTop();
  }, [pathname, scrollToTop]);

  const closeNavigation = (event) => {
    setMenuOpen(false);
    const details = event.currentTarget.closest('details');
    if (details) details.open = false;
  };

  const themeLabel = isDark ? ui.controls.themeToLight : ui.controls.themeToDark;

  const navLinkClass = (item, isActive) => {
    const active = isItemActive(item, isActive);
    return `nav-link ${active ? 'is-active' : ''}`;
  };

  const mobileLinkClass = (item, isActive) => {
    const active = isItemActive(item, isActive);
    return `nav-mobile-link ${active ? 'is-active' : ''}`;
  };

  return (
    <div className="page-shell">
      <a href="#main-content" className="skip-link">
        {ui.controls.skipToContent}
      </a>
      <header className="masthead">
        <div className="container masthead__inner">
          <Link to="/" className="brand" aria-label={`${SITE.name} — ${SITE.englishName}`}>
            <OpenBookMark className="brand__icon" />
            <span className="brand__text">
              <span className="brand__kn" lang="kn">{SITE.name}</span>
              <span className="brand__tagline" lang="kn">{SITE.tagline}</span>
            </span>
          </Link>

          <nav ref={desktopNavRef} className="nav-desktop" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) =>
              item.items ? (
                <details
                  key={item.key}
                  className={`nav-group ${
                    item.items.some((child) =>
                      isItemActive(child, pathname === child.to.split('?')[0])
                    )
                      ? 'is-active'
                      : ''
                  }`}
                >
                  <summary className="nav-link nav-group__trigger">
                    <span>{ui.nav[item.key]}</span>
                    <span className="nav-group__chevron" aria-hidden="true" />
                  </summary>
                  <div className="nav-group__menu">
                    {item.items.map((child) => (
                      <NavLink
                        key={child.to}
                        to={child.to}
                        end={child.end}
                        onClick={closeNavigation}
                        className={({ isActive }) =>
                          `nav-group__item ${
                            isItemActive(child, isActive) ? 'is-active' : ''
                          }`
                        }
                      >
                        {ui.nav[child.key]}
                      </NavLink>
                    ))}
                  </div>
                </details>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => navLinkClass(item, isActive)}
                >
                  {ui.nav[item.key]}
                </NavLink>
              )
            )}
          </nav>

          <div className="masthead__controls">
            <FontSizeControls
              fontScale={fontScale}
              setFontScale={setFontScale}
              ui={ui}
              className="font-scale-controls--masthead"
            />

            <button
              type="button"
              className="ctrl-pill"
              onClick={toggleLang}
              aria-label={ui.controls.switchLangAria}
            >
              <span lang={lang === 'kn' ? 'en' : 'kn'}>{ui.controls.switchLang}</span>
            </button>

            <button
              type="button"
              className="theme-icon-btn"
              onClick={toggleTheme}
              aria-label={themeLabel}
              aria-pressed={isDark}
              title={themeLabel}
            >
              <ClocktowerIcon lit={isDark} />
            </button>

            <button
              type="button"
              className="nav-toggle"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? ui.controls.closeMenu : ui.controls.menu}
            >
              <MenuIcon open={menuOpen} />
            </button>
          </div>
        </div>

        <div className={`nav-mobile-panel ${menuOpen ? 'is-open' : ''}`}>
          <div className="container">
            <div className="nav-mobile-settings">
              <span>{ui.controls.fontSizeLabel}</span>
              <FontSizeControls
                fontScale={fontScale}
                setFontScale={setFontScale}
                ui={ui}
                className="font-scale-controls--mobile"
              />
            </div>
            <ul className="nav-mobile-list">
              {NAV_ITEMS.map((item) =>
                item.items ? (
                  <li key={item.key} className="nav-mobile-group">
                    <span className="nav-mobile-heading">{ui.nav[item.key]}</span>
                    <ul className="nav-mobile-sublist">
                      {item.items.map((child) => (
                        <li key={child.to}>
                          <NavLink
                            to={child.to}
                            end={child.end}
                            onClick={closeNavigation}
                            className={({ isActive }) =>
                              `${mobileLinkClass(child, isActive)} nav-mobile-link--nested`
                            }
                          >
                            <span>{ui.nav[child.key]}</span>
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  </li>
                ) : (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={closeNavigation}
                      className={({ isActive }) => mobileLinkClass(item, isActive)}
                    >
                      <span>{ui.nav[item.key]}</span>
                    </NavLink>
                  </li>
                )
              )}
            </ul>
          </div>
        </div>
      </header>

      <main id="main-content" className="page-main" tabIndex={-1}>{children}</main>

      <footer className="colophon-footer">
        <div className="container colophon-footer__inner">
          <div className="colophon-footer__meta">
            <div className="colophon-footer__brand-row">
              <OpenBookMark className="colophon-footer__icon" />
              <span>{ui.footer.line}</span>
            </div>
            <div>{localizeField(SITE, 'footer', lang).value}</div>
          </div>
          <nav className="colophon-footer__links" aria-label="Footer navigation">
            <Link to="/road-to-london">{ui.nav.roadToLondon}</Link>
            <Link to="/stories">{ui.nav.stories}</Link>
            <Link to="/stories?tab=books">{ui.nav.books}</Link>
            <Link to="/stories?tab=watch-listen">{ui.nav.watchListen}</Link>
            <Link to="/about">{ui.nav.about}</Link>
            <Link to="/contact">{ui.nav.contact}</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
