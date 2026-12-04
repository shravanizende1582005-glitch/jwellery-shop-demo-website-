import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { SITE_ORIGIN } from "../utils/siteOrigin";
import "./Order.css";

const whatsappNumber = "919503559814";

function Enquire() {
  const { state } = useLocation();
  const [customWhatsappUrl, setCustomWhatsappUrl] = useState("");
  const product = state?.product || "a jewellery design";
  const itemDetails = [state?.metal, state?.category]
    .filter(Boolean)
    .join(" ");
  const message = `Hello, I would like to enquire about ${state?.metal ? `${state.metal} ` : ""}${product}.`;
  const imageUrl = state?.image
    ? new URL(state.image, SITE_ORIGIN).href
    : "";

  const handleCustomizationSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const grams = formData.get("grams");
    const budget = formData.get("budget");
    const customizationMessage = [
      message,
      "",
      ...(imageUrl ? [imageUrl, ""] : []),
      `Desired weight: ${grams} grams`,
      `Budget: ₹${budget}`,
    ].join("\n");
    const text = encodeURIComponent(customizationMessage);
    const url = `https://wa.me/${whatsappNumber}?text=${text}`;

    setCustomWhatsappUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="order-page">
      <section className="order-panel enquiry-panel">
        <p className="order-eyebrow">PERSONAL JEWELLERY ASSISTANCE</p>
        <h1>Customize your jewellery</h1>
        <p className="order-intro">
          Tell us your preferred weight and budget. Our team will help you
          customize your selection.
        </p>

        <div className="enquiry-selection">
          <span>YOUR SELECTION</span>
          {state?.image && (
            <img className="enquiry-product-image" src={state.image} alt={product} />
          )}
          <h2>{product}</h2>
          {itemDetails && <p>{itemDetails}</p>}
        </div>

        <form
          className="order-form enquiry-form"
          onSubmit={handleCustomizationSubmit}
        >
          <div className="order-form-row">
            <label>
              Desired weight (grams)
              <input
                name="grams"
                type="number"
                min="0.1"
                step="0.1"
                placeholder="e.g. 10"
                required
              />
            </label>
            <label>
              Your budget (₹)
              <input
                name="budget"
                type="number"
                min="1"
                step="1"
                placeholder="e.g. 50000"
                required
              />
            </label>
          </div>
          <button className="order-primary-link whatsapp-link" type="submit">
            Send customization request
          </button>
        </form>

        {customWhatsappUrl && (
          <div className="enquiry-submit-status" role="status">
            <p>
              Your direct WhatsApp chat is ready with the customization details
              and product image link.
            </p>
            <a href={customWhatsappUrl} target="_blank" rel="noreferrer">
              WhatsApp did not open? Open the chat
            </a>
          </div>
        )}

        <p className="enquiry-phone">+91 95035 59814</p>
        <Link className="order-back-link" to="/collections">
          Back to collections
        </Link>
      </section>
    </main>
  );
}

export default Enquire;
