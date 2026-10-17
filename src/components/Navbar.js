
import { Link } from "react-router-dom";

function Navbar() {
  return (
    <>
      <div className="announcement">
        A Tradition of Elegance & Trust
      </div>

      <nav className="navbar">
        <Link to="/" className="brand">
          <span>RAMESH KUMAR</span>
          <small>PUKHARAJ PORWAL JEWELLERS</small>
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/about">About Us</Link>
          <Link to="/collections">Collections</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/feedback">Feedback</Link>
        </div>
      </nav>
    </>
  );
}

export default Navbar;
