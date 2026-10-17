
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const heroImages = [
  {
    url: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=2000&q=85",
    title: "Elegance That Lasts Forever",
    subtitle: "Discover jewellery that makes every moment special.",
  },
  {
    url: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=2000&q=85",
    title: "A Touch of Timeless Luxury",
    subtitle: "Celebrate your style with beautiful jewellery.",
  },
  {
    url: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=2000&q=85",
    title: "Made for Your Special Moments",
    subtitle: "Find something beautiful for every celebration.",
  },
  {
    url: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=2000&q=85",
    title: "Beauty in Every Detail",
    subtitle: "Explore designs inspired by elegance and tradition.",
  },
  {
    url: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=2000&q=85",
    title: "Celebrate Your Unique Style",
    subtitle: "Jewellery for the moments you treasure forever.",
  },
];

const categories = [
  {
    name: "Gold Jewellery",
    description: "Timeless elegance for every occasion",
    image:
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=700&q=85",
  },
  {
    name: "Necklaces",
    description: "Beautiful designs that make a statement",
    image:
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=700&q=85",
  },
  {
    name: "Rings",
    description: "Little details, unforgettable memories",
    image:
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=700&q=85",
  },
  {
    name: "Traditional Designs",
    description: "Celebrate the beauty of tradition",
    image:
      "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=700&q=85",
  },
];

function Home() {
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveImage((current) => (current + 1) % heroImages.length);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <>
    <div className="home-page">
      {/* HERO SLIDESHOW */}
      <section className="hero-section">
        {heroImages.map((image, index) => (
          <div
            key={image.url}
            className={`hero-slide ${
              activeImage === index ? "active" : ""
            }`}
            style={{ backgroundImage: `url("${image.url}")` }}
            aria-hidden={activeImage !== index}
          />
        ))}

        <div className="hero-overlay" />

        <div className="hero-content" key={activeImage}>
          <p className="hero-eyebrow">
            RAMESH KUMAR PUKHARAJ PORWAL JEWELLERS
          </p>

          <span className="hero-gold-line" />

          <h1>{heroImages[activeImage].title}</h1>

          <p className="hero-description">
            {heroImages[activeImage].subtitle}
          </p>

          <div className="hero-buttons">
            <Link to="/collections" className="btn-gold">
              Explore Collections <span>↗</span>
            </Link>

            <Link to="/about" className="btn-outline">
              Discover Our Story
            </Link>
          </div>

          <div className="hero-indicators" aria-label="Slideshow navigation">
            {heroImages.map((image, index) => (
              <button
                key={image.url}
                className={`hero-dot ${
                  activeImage === index ? "selected" : ""
                }`}
                onClick={() => setActiveImage(index)}
                aria-label={`Show slide ${index + 1}`}
                aria-pressed={activeImage === index}
              />
            ))}
          </div>
        </div>

        <div className="hero-side-label">BEAUTY • HERITAGE • ELEGANCE</div>

        <div className="hero-bottom-note">
          <span>01 — 05</span>
          <span>Discover something beautiful</span>
        </div>
      </section>

      {/* BRAND INTRODUCTION */}
      <section className="welcome-section">
        <div className="welcome-decoration">R</div>

        <div className="section-heading">
          <p className="section-eyebrow">WELCOME TO OUR JEWELLERY HOUSE</p>
          <h2>
            Some moments deserve
            <br />
            <span>something extraordinary.</span>
          </h2>
          <div className="heading-divider">
            <span />
            ◆
            <span />
          </div>
          <p className="welcome-description">
            Jewellery is more than an ornament. It is a memory, a celebration,
            a tradition and a part of your story. Discover beautiful designs
            for life's precious moments at Ramesh Kumar Pukharaj Porwal
            Jewellers.
          </p>
        </div>
      </section>

      {/* FEATURED CATEGORIES */}
      <section className="categories-section">
        <div className="section-topline">
          <div>
            <p className="section-eyebrow">THE BEAUTY OF JEWELLERY</p>
            <h2>Explore Our Collections</h2>
          </div>

          <Link to="/collections" className="text-link">
            View All Collections ↗
          </Link>
        </div>

        <div className="category-grid">
          {categories.map((category, index) => (
            <Link
              to="/collections"
              className="category-card"
              key={category.name}
            >
              <div className="category-image-wrap">
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                />
                <span className="category-number">
                  0{index + 1}
                </span>
                <span className="category-arrow">↗</span>
              </div>

              <div className="category-info">
                <h3>{category.name}</h3>
                <p>{category.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* OUR STORY */}
      <section className="story-section">
        <div className="story-image">
          <img
            src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1200&q=85"
            alt="Jewellery craftsmanship and elegant jewellery designs"
            loading="lazy"
          />
          <div className="story-image-caption">
            <span>BEAUTY THAT CONNECTS GENERATIONS</span>
          </div>
        </div>

        <div className="story-content">
          <p className="section-eyebrow">A LITTLE ABOUT US</p>

          <h2>
            Our Story,
            <br />
            <span>Your Celebrations.</span>
          </h2>

          <div className="story-divider" />

          <p>
            Every piece of jewellery carries a feeling, a memory and a story
            waiting to be treasured. At Ramesh Kumar Pukharaj Porwal Jewellers,
            we welcome you to explore jewellery for the occasions that matter
            most to you.
          </p>

          <p>
            Located at Gandhi Chowk, Islampur, our jewellery house brings you
            a selection of gold, silver and diamond jewellery to explore for
            celebrations, gifting and everyday elegance.
          </p>

          <Link to="/about" className="story-button">
            MORE ABOUT US <span>↗</span>
          </Link>
        </div>
      </section>

      {/* STORE VISIT CTA */}
      <section className="visit-section">
        <div className="visit-inner">
          <p className="section-eyebrow">YOUR NEXT TREASURE AWAITS</p>
          <h2>Come Find Something Beautiful.</h2>
          <p>
            Visit us at Gandhi Chowk, Islampur, and explore jewellery for
            your special moments.
          </p>

          <div className="visit-buttons">
            <Link to="/contact" className="btn-gold">
              Visit Our Store <span>↗</span>
            </Link>

            <Link to="/collections" className="visit-text-link">
              Browse Collections →
            </Link>
          </div>
        </div>
      </section>
    </div>
    <div className="home-mobile-contact-actions" role="group" aria-label="Contact the shop">
      <a
        className="home-mobile-contact-link home-mobile-whatsapp"
        href="https://wa.me/919503559814"
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with us on WhatsApp"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L3 20l1.2-5a8.2 8.2 0 1 1 16-3.3Z" />
          <path d="M8.3 8.2c.2-.4.4-.5.7-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.3.1.5-.1.7l-.5.5c-.2.2-.2.4-.1.6.5.9 1.2 1.6 2 2.1.2.1.4.1.6-.1l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.4.5 0 .4-.2 1-.6 1.3-.4.4-.9.5-1.3.5s-.9-.1-1.5-.4c-.6-.2-2-.8-3.4-2.2-1.1-1.1-1.8-2.4-2-2.8-.2-.4-.1-.8 0-1.1.1-.3.3-.7.6-1.1Z" />
        </svg>
        <span>WhatsApp</span>
      </a>
      <a
        className="home-mobile-contact-link home-mobile-call"
        href="tel:+919503559814"
        aria-label="Call our shop"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 8.9a16 16 0 0 0 6 6l1.2-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.8 2.1Z" />
        </svg>
        <span>Call</span>
      </a>
    </div>
    </>
  );
}

export default Home;
