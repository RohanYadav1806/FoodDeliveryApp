export default function SiteFooter({ navigateTo, openAuth }) {
  function followLink(event, action) {
    event.preventDefault();
    action();
  }

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <a href="#home" className="nav-brand" onClick={() => navigateTo('home')}>
              <div className="brand-icon">FF</div>
              Flavour<span className="brand-accent">Fusion</span>
            </a>
            <p>Your food ordering platform. Discover dishes, place orders and manage your order history in one place.</p>
          </div>

          <div className="footer-col">
            <h4>Quick Links</h4>
            <a href="#home" onClick={(event) => followLink(event, () => navigateTo('home'))}>Home</a>
            <a href="#menu" onClick={(event) => followLink(event, () => navigateTo('menu'))}>Menu</a>
            <a href="#restaurants" onClick={(event) => followLink(event, () => navigateTo('restaurants'))}>Restaurants</a>
            <a href="#orders" onClick={(event) => followLink(event, () => navigateTo('orders'))}>My Orders</a>
          </div>

          <div className="footer-col">
            <h4>Ordering</h4>
            <a href="#menu" onClick={(event) => followLink(event, () => navigateTo('menu'))}>Order with Flavour Fusion</a>
            <span className="footer-note">External delivery-platform integrations are not connected.</span>
            <span className="footer-note">Online payment is not enabled.</span>
          </div>

          <div className="footer-col">
            <h4>Account</h4>
            <a href="#home" onClick={(event) => followLink(event, () => openAuth('login'))}>Sign In</a>
            <a href="#home" onClick={(event) => followLink(event, () => openAuth('register'))}>Create Account</a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Flavour Fusion. All rights reserved.</span>
          <div className="footer-socials">
            <button type="button" className="btn-icon" title="Facebook">f</button>
            <button type="button" className="btn-icon" title="X">X</button>
            <button type="button" className="btn-icon" title="Instagram">in</button>
          </div>
        </div>
      </div>
    </footer>
  );
}
