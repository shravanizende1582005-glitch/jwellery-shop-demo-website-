
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <h2>Ramesh Kumar</h2>
      <p>Pukharaj Porwal Jewellers</p>
      <p>Gandhi Chowk, Islampur, Maharashtra 415409</p>

      <div className="footer-links">
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
        <Link to="/collections">Collections</Link>
        <Link to="/contact">Contact</Link>
        <Link to="/feedback">Feedback</Link>
      </div>

      <p className="copyright">
        © {new Date().getFullYear()} Ramesh Kumar Pukharaj Porwal Jewellers.
      </p>
    </footer>
  );
}

export default Footer;
