
import { useState } from "react";
import { Link } from "react-router-dom";
import { useUserAuth } from "./UserAuth";

function Navbar() {
  const { user, openAuth } = useUserAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const handleLoginClick = () => {
    closeMobileMenu();
    openAuth();
  };

  return (
    <>
      <div className="announcement">
        A Tradition of Elegance & Trust
      </div>

      <nav className="navbar">
        <Link to="/" className="brand">
          <img
            className="brand-logo"
            src="/images/logo-cropped.png"
            alt="Ramesh Kumar Pukhraj Porwal Jewellers logo"
          />
          <span className="brand-copy">
            <span>RAMESH KUMAR</span>
            <small>PUKHARAJ PORWAL JEWELLERS</small>
          </span>
        </Link>

        <button
          className="navbar-menu-toggle"
          type="button"
          aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMobileMenuOpen}
          aria-controls="site-navigation"
          onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
        >
          <span aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>

        <div
          className={`nav-links${isMobileMenuOpen ? " is-open" : ""}`}
          id="site-navigation"
        >
          <Link to="/" onClick={closeMobileMenu}>Home</Link>
          <Link to="/about" onClick={closeMobileMenu}>About Us</Link>
          <Link to="/collections" onClick={closeMobileMenu}>Collections</Link>
          <Link to="/gold-rates" onClick={closeMobileMenu}>Gold Rates</Link>
          <Link to="/contact" onClick={closeMobileMenu}>Contact</Link>
          <Link to="/feedback" onClick={closeMobileMenu}>Feedback</Link>
          <Link to="/admin" onClick={closeMobileMenu}>Admin</Link>
          <button
            className="navbar-login-button"
            type="button"
            onClick={handleLoginClick}
          >
            {user ? "My account" : "Log in"}
          </button>
        </div>
      </nav>
    </>
  );
}

export default Navbar;
