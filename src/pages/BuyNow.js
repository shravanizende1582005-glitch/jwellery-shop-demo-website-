import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./Order.css";

function BuyNow() {
  const { state } = useLocation();
  const [submitted, setSubmitted] = useState(false);
  const product = state?.product || "Jewellery design";
  const productDetails = [state?.metal, state?.category]
    .filter(Boolean)
    .join(" ");

  if (submitted) {
    return (
      <main className="order-page">
        <section className="order-panel order-success" role="status">
          <span className="order-success-mark" aria-hidden="true">OK</span>
          <p className="order-eyebrow">THANK YOU</p>
          <h1>Your order request was submitted successfully.</h1>
          <p>
            Our team will contact you to confirm availability and arrange the
            next steps for your {product.toLowerCase()}.
          </p>
          <Link className="order-primary-link" to="/collections">
            Continue browsing
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="order-page">
      <section className="order-panel">
        <p className="order-eyebrow">RAMESH KUMAR PUKHARAJ PORWAL JEWELLERS</p>
        <h1>Buy Now</h1>
        <p className="order-intro">
          Share your details and our team will contact you about your selection.
        </p>

        <div className="order-product">
          {state?.image && <img src={state.image} alt={product} />}
          <div>
            <span>YOUR SELECTION</span>
            <h2>{product}</h2>
            {productDetails && <p>{productDetails}</p>}
          </div>
        </div>

        <form
          className="order-form"
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
          }}
        >
          <label>
            Full name
            <input name="name" type="text" autoComplete="name" required />
          </label>
          <div className="order-form-row">
            <label>
              Phone number
              <input
                name="phone"
                type="tel"
                autoComplete="tel"
                required
              />
            </label>
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
              />
            </label>
          </div>
          <label>
            Address
            <textarea
              name="address"
              autoComplete="street-address"
              rows="3"
              required
            />
          </label>
          <button className="order-primary-link" type="submit">
            Submit order request
          </button>
        </form>
      </section>
    </main>
  );
}

export default BuyNow;