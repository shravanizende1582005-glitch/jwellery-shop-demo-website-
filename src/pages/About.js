
import { Link } from "react-router-dom";
import "./About.css";

const values = [
  {
    number: "01",
    icon: "✧",
    title: "Timeless Elegance",
    description:
      "Discover jewellery styles for celebrations, meaningful gifts and everyday elegance.",
  },
  {
    number: "02",
    icon: "◇",
    title: "Beauty & Tradition",
    description:
      "Explore designs inspired by the beauty of Indian jewellery and special occasions.",
  },
  {
    number: "03",
    icon: "♡",
    title: "Personal Service",
    description:
      "We welcome you to explore our collections and find jewellery that suits your style.",
  },
];

function About() {
  return (
    <div className="about-page">
      {/* BACKGROUND VIDEO HERO */}
      <section className="about-hero">
        <video
          className="about-hero-video"
          autoPlay
          muted
          loop
          playsInline
          poster={`${process.env.PUBLIC_URL}/images/goldbangels1.jpg`}
          aria-label="Jewellery showroom background video"
        >
          <source
            src={`${process.env.PUBLIC_URL}/videos/jwellery.mp4`}
            type="video/mp4"
          />
        </video>

        <div className="about-hero-overlay" />

        <div className="about-hero-content">
          <p className="about-eyebrow">
            RAMESH KUMAR PUKHARAJ PORWAL JEWELLERS
          </p>

          <span className="about-gold-line" />

          <h1>
            A Legacy of
            <br />
            <span>Elegance &amp; Trust</span>
          </h1>

          <p className="about-hero-description">
            Every jewel tells a story. Every celebration creates a memory.
            Discover the beauty of jewellery made for life's precious moments.
          </p>

          <div className="about-hero-buttons">
            <Link to="/collections" className="about-gold-button">
              EXPLORE COLLECTIONS <span>↗</span>
            </Link>

            <a href="#our-story" className="about-outline-button">
              DISCOVER OUR STORY
            </a>
          </div>
        </div>

        <div className="about-hero-bottom">
          <span>BEAUTY</span>
          <span className="about-bottom-divider" />
          <span>TRADITION</span>
          <span className="about-bottom-divider" />
          <span>ELEGANCE</span>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="about-intro">
        <div className="about-intro-mark">R</div>

        <p className="about-section-label">WELCOME TO OUR WORLD</p>

        <h2>
          More Than Jewellery.
          <br />
          <span>A Part of Your Story.</span>
        </h2>

        <div className="about-heading-decoration">
          <span />
          ◆
          <span />
        </div>

        <p className="about-intro-text">
          Jewellery is a symbol of love, tradition, celebration and memories.
          At Ramesh Kumar Pukharaj Porwal Jewellers, we invite you to explore
          jewellery for the moments you treasure and the occasions you
          celebrate.
        </p>
      </section>

      {/* OUR STORY */}
      <section className="about-story" id="our-story">
        <div className="about-story-image">
          <img
            src={`${process.env.PUBLIC_URL}/images/goldbangels1.jpg`}
            alt="Traditional gold bangles with emerald and ruby details"
            loading="lazy"
          />

          <div className="about-image-label">
            <span>THE ART OF JEWELLERY</span>
          </div>
        </div>

        <div className="about-story-content">
          <p className="about-section-label">OUR STORY</p>

          <h2>
            Jewellery That
            <br />
            <span>Celebrates You.</span>
          </h2>

          <div className="about-story-line" />

          <p>
            Some of life's most beautiful memories are connected with
            jewellery — a wedding, a family celebration, a thoughtful gift or
            a special moment just for you.
          </p>

          <p>
            At Ramesh Kumar Pukharaj Porwal Jewellers, located at Gandhi Chowk,
            Islampur, Maharashtra, we welcome customers to discover gold,
            silver and diamond jewellery for different tastes and occasions.
          </p>

          <p>
            Our aim is to make your visit a pleasant experience as you explore
            designs, find inspiration and choose jewellery that feels special
            to you.
          </p>

          <Link to="/collections" className="about-story-link">
            DISCOVER OUR COLLECTIONS <span>↗</span>
          </Link>
        </div>
      </section>

      {/* VALUES */}
      <section className="about-values">
        <div className="about-values-heading">
          <p className="about-section-label">WHAT MAKES JEWELLERY SPECIAL</p>
          <h2>Our Guiding Values</h2>
          <p>
            The little details that make choosing jewellery a meaningful
            experience.
          </p>
        </div>

        <div className="about-values-grid">
          {values.map((value) => (
            <article className="about-value-card" key={value.number}>
              <div className="about-value-top">
                <span className="about-value-number">{value.number}</span>
                <span className="about-value-icon" aria-hidden="true">
                  {value.icon}
                </span>
              </div>

              <h3>{value.title}</h3>
              <p>{value.description}</p>

              <span className="about-value-bottom-line" />
            </article>
          ))}
        </div>
      </section>

      {/* VISIT THE STORE */}
      <section
        className="about-visit"
        style={{
          backgroundImage:
            'linear-gradient(rgba(48, 17, 25, 0.94), rgba(48, 17, 25, 0.94)), url("/images/goldbangels1.jpg")',
        }}
      >
        <div className="about-visit-content">
          <p className="about-section-label">YOUR STORY, YOUR STYLE</p>

          <h2>
            Find Something
            <br />
            <span>Beautiful.</span>
          </h2>

          <p>
            Visit us at Gandhi Chowk, Islampur, and explore jewellery for your
            special moments.
          </p>

          <div className="about-visit-buttons">
            <Link to="/contact" className="about-gold-button">
              PLAN YOUR VISIT <span>↗</span>
            </Link>

            <Link to="/" className="about-back-home">
              BACK TO HOME
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;
