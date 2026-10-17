
import { useState } from "react";
import "./Contact.css";

const whatsappNumber = "919503559814";
const shopAddress = "Gandhi Chowk, Islampur, Maharashtra 415409";
const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shopAddress)}`;

function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = formData.get("name");
    const phone = formData.get("phone");
    const email = formData.get("email") || "Not provided";
    const enquiry = formData.get("message");
    const message = [
      "Hello, I have a jewellery enquiry.",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Email: ${email}`,
      `Message: ${enquiry}`,
    ].join("\n");
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    setWhatsappUrl(url);
    setSubmitted(true);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="contact-page">
      <header className="contact-heading">
        <p className="contact-eyebrow">WE WOULD LOVE TO HEAR FROM YOU</p>
        <h1>Visit or contact us</h1>
        <p>Our team is here to help with your jewellery enquiries.</p>
      </header>

      <div className="contact-layout">
        <aside className="contact-details">
          <p className="contact-eyebrow">FIND OUR STORE</p>
          <h2>Come say hello.</h2>

          <div className="contact-detail-block">
            <h3>Address</h3>
            <address>{shopAddress}</address>
            <a href={directionsUrl} target="_blank" rel="noreferrer">
              Get directions <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className="contact-detail-block">
            <h3>Call or WhatsApp</h3>
            <div className="contact-actions">
              <a
                className="contact-action-link contact-action-whatsapp"
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L3 20l1.2-5a8.2 8.2 0 1 1 16-3.3Z" />
                  <path d="M8.3 8.2c.2-.4.4-.5.7-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.3.1.5-.1.7l-.5.5c-.2.2-.2.4-.1.6.5.9 1.2 1.6 2 2.1.2.1.4.1.6-.1l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.4.5 0 .4-.2 1-.6 1.3-.4.4-.9.5-1.3.5s-.9-.1-1.5-.4c-.6-.2-2-.8-3.4-2.2-1.1-1.1-1.8-2.4-2-2.8-.2-.4-.1-.8 0-1.1.1-.3.3-.7.6-1.1Z" />
                </svg>
                <span>WhatsApp</span>
              </a>
              <a
                className="contact-action-link contact-action-call"
                href="tel:+919503559814"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 8.9a16 16 0 0 0 6 6l1.2-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.8 2.1Z" />
                </svg>
                <span>Call</span>
              </a>
            </div>
          </div>

          <p className="contact-store-name">
            Ramesh Kumar Pukharaj Porwal Jewellers
          </p>
        </aside>

        <section className="contact-form-section">
          <p className="contact-eyebrow">SEND AN ENQUIRY</p>
          <h2>How can we help?</h2>

          {submitted ? (
            <div className="contact-submit-status" role="status">
              <p>Your enquiry is ready in WhatsApp.</p>
              <a href={whatsappUrl} target="_blank" rel="noreferrer">
                Continue to WhatsApp <span aria-hidden="true">↗</span>
              </a>
            </div>
          ) : (
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="contact-form-row">
                <label>
                  Your name
                  <input name="name" type="text" autoComplete="name" required />
                </label>
                <label>
                  Phone number
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                  />
                </label>
              </div>
              <label>
                Email address <span className="contact-optional">Optional</span>
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                />
              </label>
              <label>
                Your message
                <textarea name="message" rows="5" required />
              </label>
              <button className="contact-submit" type="submit">
                Send enquiry <span aria-hidden="true">↗</span>
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}

export default Contact;
