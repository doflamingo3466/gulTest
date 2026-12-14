import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  User,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  Sun,
  Moon,
  House,
  Store,
} from '../components/Icons';
import { useStore } from '../context/FirebaseStoreContext';
import { getSubcategories } from '../data/categories';

const departments = ['Men', 'Women', 'Kids'];

function readTheme() {
  if (typeof window === 'undefined') return 'system';
  return localStorage.getItem('gm-theme-mode-v18') || 'system';
}

function systemTheme() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function Header() {
  const { cartCount, db } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [themeMode, setThemeMode] = useState(readTheme);
  const [theme, setTheme] = useState(() =>
    readTheme() === 'system' ? systemTheme() : readTheme(),
  );
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    const apply = () =>
      setTheme(themeMode === 'system' ? (media?.matches ? 'dark' : 'light') : themeMode);
    apply();
    media?.addEventListener?.('change', apply);
    localStorage.setItem('gm-theme-mode-v18', themeMode);
    return () => media?.removeEventListener?.('change', apply);
  }, [themeMode]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function closeMenu() {
    setMenuOpen(false);
  }

  function openSearch() {
    setSearchOpen(value => !value);
    setMenuOpen(false);
  }

  function submitSearch(event) {
    event.preventDefault();
    const query = event.currentTarget.elements.q.value.trim();
    if (!query) return;
    navigate(`/collections/all?q=${encodeURIComponent(query)}`);
    setSearchOpen(false);
  }

  function toggleTheme() {
    setThemeMode(current =>
      current === 'system' ? 'light' : current === 'light' ? 'dark' : 'system',
    );
  }

  return (
    <>
      <div className="utility">
        <span>EST. 1968 · BESPOKE SHOEMAKERS</span>
        <span>{db.siteContent?.announcement || 'COMPLIMENTARY DELIVERY ON SELECTED ORDERS'}</span>
        <span>DELIVERY ACROSS PAKISTAN</span>
      </div>

      {db.ribbon?.active && (
        <div className="promo-ribbon">
          {db.ribbon.text} <b>{db.ribbon.code}</b> <span>—</span> A considered first step.
        </div>
      )}

      <header className="site-header">
        <button
          className="mobile-menu icon-btn"
          onClick={() => {
            setMenuOpen(!menuOpen);
            setSearchOpen(false);
          }}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <Link to="/" className="brand" onClick={closeMenu}>
          <img
            src={
              theme === 'dark'
                ? '/assets/gul-muhammad-symbol-light.png'
                : '/assets/gul-muhammad-symbol-dark.png'
            }
            alt="Gul Muhammad Shoemakers logo"
          />
          <span>
            GUL MUHAMMAD<small>SHOEMAKERS · EST. 1968</small>
          </span>
        </Link>

        <nav className={menuOpen ? 'main-nav open' : 'main-nav'} aria-label="Main navigation">
          {departments.map(department => (
            <div className="nav-department" key={department}>
              <NavLink
                className="nav-department-trigger"
                to={`/collections/${department.toLowerCase()}`}
                onClick={closeMenu}
              >
                {department} <ChevronDown size={12} />
              </NavLink>
              <div className="mega-menu">
                <div className="mega-menu-intro">
                  <span className="eyebrow">THE GUL MUHAMMAD EDIT</span>
                  <h3>{department}'s footwear</h3>
                  <p>Considered styles, made to be worn and kept for years.</p>
                  <Link to={`/collections/${department.toLowerCase()}`} onClick={closeMenu}>
                    SHOP ALL {department.toUpperCase()} ↗
                  </Link>
                </div>
                <div className="mega-menu-links">
                  <span className="mega-menu-label">SHOP BY CATEGORY</span>
                  {getSubcategories(department).map(category => (
                    <Link
                      key={category}
                      to={`/collections/${department.toLowerCase()}?subcategory=${encodeURIComponent(category)}`}
                      onClick={closeMenu}
                    >
                      {category}
                      <span>↗</span>
                    </Link>
                  ))}
                </div>
                <div className="mega-menu-note">
                  <span>EST. 1968</span>
                  <b>
                    Crafted with intention.
                    <br />
                    Worn with distinction.
                  </b>
                  <small>DISCOVER THE SHOEMAKERS</small>
                </div>
              </div>
            </div>
          ))}
          <NavLink to="/collections/all" onClick={closeMenu}>
            Collection
          </NavLink>
          <NavLink to="/sale" className="sale-nav-link" onClick={closeMenu}>
            Sale
          </NavLink>
          <NavLink to="/about" onClick={closeMenu}>
            Our Story
          </NavLink>
          <NavLink to="/contact" onClick={closeMenu}>
            Contact
          </NavLink>
          <NavLink to="/policies" onClick={closeMenu}>
            Policies
          </NavLink>
        </nav>

        <div className="header-actions">
          <button className="icon-btn" onClick={openSearch} aria-label="Search">
            <Search />
          </button>
          <Link className="icon-btn" to="/account" aria-label="Account">
            <User />
          </Link>
          <button
            className={`theme-switch ${theme === 'dark' ? 'is-dark' : ''}`}
            onClick={toggleTheme}
            aria-label={`Appearance: ${themeMode}. Tap to cycle system, light and dark.`}
            aria-pressed={theme === 'dark'}
            title={`Appearance: ${themeMode}`}
          >
            <span className="theme-switch-track">
              <Sun className="theme-sun" size={13} />
              <Moon className="theme-moon" size={13} />
              <span className="theme-switch-thumb" />
            </span>
            <span className="theme-switch-label">
              {themeMode === 'system' ? 'AUTO' : theme.toUpperCase()}
            </span>
          </button>
          <Link className="bag-link" to="/bag">
            <ShoppingBag />
            <span>Bag ({cartCount})</span>
          </Link>
        </div>
      </header>

      {searchOpen && (
        <form className="search-panel" onSubmit={submitSearch}>
          <Search />
          <input name="q" placeholder="Search the collection, style or SKU…" autoFocus />
          <button type="submit">Search</button>
          <button
            type="button"
            className="search-close"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
          >
            <X size={18} />
          </button>
        </form>
      )}

      <nav className="mobile-dock" aria-label="Quick navigation">
        <Link
          to="/"
          onClick={closeMenu}
          className={location.pathname === '/' ? 'active' : ''}
          aria-current={location.pathname === '/' ? 'page' : undefined}
        >
          <House />
          <span>Home</span>
        </Link>
        <Link
          to="/collections/men"
          onClick={closeMenu}
          className={
            location.pathname.startsWith('/collections') || location.pathname.startsWith('/product')
              ? 'active'
              : ''
          }
        >
          <Store />
          <span>Shop</span>
        </Link>
        <button
          type="button"
          onClick={openSearch}
          className={searchOpen ? 'active' : ''}
          aria-pressed={searchOpen}
        >
          <Search />
          <span>Search</span>
        </button>
        <Link
          to="/account"
          onClick={closeMenu}
          className={location.pathname === '/account' ? 'active' : ''}
        >
          <User />
          <span>Account</span>
        </Link>
        <Link
          to="/bag"
          onClick={closeMenu}
          className={`dock-bag ${location.pathname === '/bag' ? 'active' : ''}`}
        >
          <ShoppingBag />
          <span>Bag</span>
          {cartCount > 0 && <i>{cartCount}</i>}
        </Link>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Appearance ${themeMode}; tap to change`}
        >
          <span className="dock-theme-icon">{theme === 'dark' ? <Moon /> : <Sun />}</span>
          <span>{themeMode === 'system' ? 'Auto' : theme === 'dark' ? 'Dark' : 'Light'}</span>
        </button>
      </nav>
    </>
  );
}