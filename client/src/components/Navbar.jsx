import Icon from './Icon';

export default function Navbar({
  user,
  currentPage,
  navigateTo,
  mobileMenuOpen,
  setMobileMenuOpen,
  settingsOpen,
  setSettingsOpen,
  theme,
  setTheme,
  userMenuOpen,
  setUserMenuOpen,
  cartCount,
  onOpenCart,
  onOpenAuth,
  onLogout,
  showToast,
}) {
  const pages = ['home', 'menu', 'restaurants', 'orders'];

  function chooseTheme(option) {
    setTheme(option);
    setSettingsOpen(false);
    const label = option === 'desktop' ? 'Desktop' : `${option[0].toUpperCase()}${option.slice(1)}`;
    showToast(`Theme changed to ${label}`, 'info');
  }

  return (
    <nav className="navbar" id="navbar">
      <div className="container">
        <a href="#home" className="nav-brand" onClick={() => navigateTo('home')}>
          <div className="brand-icon">FF</div>
          Flavour<span className="brand-accent">Fusion</span>
        </a>

        <div className={`nav-links ${mobileMenuOpen ? 'active' : ''}`}>
          {pages.map((page) => (
            <a
              key={page}
              href={`#${page}`}
              className={`nav-link ${currentPage === page ? 'active' : ''}`}
              onClick={(event) => {
                event.preventDefault();
                navigateTo(page);
              }}
            >
              {page === 'orders' ? (user?.usertype === 'admin' ? 'Manage Orders' : 'My Orders') : page[0].toUpperCase() + page.slice(1)}
            </a>
          ))}
        </div>

        <div className="nav-actions">
          <div className="settings-dropdown">
            <button
              type="button"
              className="btn-icon"
              title="Settings"
              aria-label="Settings"
              onClick={() => {
                setSettingsOpen((isOpen) => !isOpen);
                setUserMenuOpen(false);
              }}
            >
              <Icon name="settings" />
            </button>
            <div className={`settings-menu ${settingsOpen ? 'active' : ''}`}>
              <h4>Theme</h4>
              <div className="theme-options">
                {['dark', 'light', 'desktop'].map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={`theme-option ${theme === option ? 'active' : ''}`}
                    onClick={() => chooseTheme(option)}
                  >
                    <span className={`theme-dot ${option}-dot`} />
                    {option[0].toUpperCase() + option.slice(1)} Theme
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button type="button" className="btn-icon cart-btn" onClick={onOpenCart} aria-label="Open cart">
            <Icon name="cart" />
            <span className="cart-badge">{cartCount}</span>
          </button>

          {!user ? (
            <div id="authButtons">
              <button type="button" className="btn btn-primary btn-sm" onClick={onOpenAuth}>Sign In</button>
            </div>
          ) : (
            <div className="user-dropdown">
              <button
                type="button"
                className="user-avatar"
                aria-label="User menu"
                onClick={() => {
                  setUserMenuOpen((isOpen) => !isOpen);
                  setSettingsOpen(false);
                }}
              >
                {(user.userName || 'U')[0].toUpperCase()}
              </button>
              <div className={`user-dropdown-menu ${userMenuOpen ? 'active' : ''}`}>
                <button type="button"><span>{user.userName}</span></button>
                <button type="button"><span>{user.email}</span></button>
                <button type="button" onClick={() => { setUserMenuOpen(false); navigateTo('orders'); }}>
                  {user.usertype === 'admin' ? 'Manage Orders' : 'My Orders'}
                </button>
                <button type="button" className="danger" onClick={onLogout}>Logout</button>
              </div>
            </div>
          )}

          <button
            type="button"
            className={`hamburger ${mobileMenuOpen ? 'active' : ''}`}
            aria-label="Toggle navigation"
            onClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>
    </nav>
  );
}
