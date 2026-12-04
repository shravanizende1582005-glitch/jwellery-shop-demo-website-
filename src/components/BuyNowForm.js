import { useEffect, useRef, useState } from "react";
import { buildBuyNowUrl } from "../utils/whatsapp";
import "../pages/Order.css";
import "./BuyNowForm.css";

function formatPrice(value) {
  const price = Number(value);
  if (!Number.isFinite(price) || price <= 0) return "Price on request";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

function BuyNowForm({
  product,
  productUrl,
  user,
  onClose,
  onOpenWhatsApp = (url) => window.location.assign(url),
}) {
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = dialogRef.current.querySelectorAll(
        'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), [href], [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [onClose]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const customerDetails = {
      name: String(formData.get("name") || "").trim(),
      phone: String(formData.get("phone") || "").trim(),
      address: String(formData.get("address") || "").trim(),
      city: String(formData.get("city") || "").trim(),
      pincode: String(formData.get("pincode") || "").trim(),
      quantity: String(formData.get("quantity") || "").trim(),
      size: String(formData.get("size") || "").trim(),
    };

    try {
      onOpenWhatsApp(buildBuyNowUrl(product, productUrl, customerDetails));
    } catch (error) {
      console.error("Unable to open the WhatsApp order request.", error);
      setFormError("WhatsApp could not be opened. Please try submitting again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const productDetails = [
    product.metal,
    product.category,
    product.weightGrams ? `${product.weightGrams} g` : null,
  ]
    .filter((detail) => detail !== undefined && detail !== null && detail !== "")
    .join(" · ");

  return (
    <div
      className="buy-now-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="buy-now-dialog order-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="buy-now-title"
      >
        <button
          ref={closeButtonRef}
          className="buy-now-close"
          type="button"
          aria-label="Close Buy Now form"
          onClick={onClose}
        >
          ×
        </button>
        <p className="order-eyebrow">PORWAL JEWELLERS · ORDER REQUEST</p>
        <h1 id="buy-now-title">Complete your order details</h1>
        <p className="order-intro">
          Review your product and contact details before continuing to WhatsApp.
        </p>

        <div className="order-product">
          {product.image ? (
            <img src={product.image} alt={product.name} />
          ) : (
            <div className="buy-now-image-placeholder">No product photo</div>
          )}
          <div>
            <span>YOUR SELECTION</span>
            <h2>{product.name}</h2>
            {productDetails && <p>{productDetails}</p>}
            <p>{formatPrice(product.price)}</p>
          </div>
        </div>
        {!product.image && (
          <p className="buy-now-image-status" role="status">
            No product photo is available. Submitting will share the product link instead.
          </p>
        )}

        <form className="order-form" onSubmit={handleSubmit}>
          <div className="order-form-row">
            <label>
              Full name
              <input
                name="name"
                type="text"
                autoComplete="name"
                defaultValue={user.displayName || ""}
                maxLength="120"
                required
              />
            </label>
            <label>
              Phone number
              <input
                name="phone"
                type="tel"
                autoComplete="tel"
                defaultValue={user.phoneNumber || ""}
                maxLength="30"
                required
              />
            </label>
          </div>
          <label>
            Delivery address
            <textarea
              name="address"
              autoComplete="street-address"
              rows="2"
              maxLength="500"
              required
            />
          </label>
          <div className="order-form-row">
            <label>
              City
              <input
                name="city"
                type="text"
                autoComplete="address-level2"
                maxLength="100"
                required
              />
            </label>
            <label>
              PIN code
              <input
                name="pincode"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                pattern="[0-9]{6}"
                maxLength="6"
                title="Enter a 6-digit PIN code."
                required
              />
            </label>
          </div>
          <div className="order-form-row">
            <label>
              Quantity
              <input
                name="quantity"
                type="number"
                min="1"
                step="1"
                defaultValue="1"
                required
              />
            </label>
            <label>
              Size (enter “Free Size” if applicable)
              <input name="size" type="text" maxLength="40" required />
            </label>
          </div>
          {formError && <p className="admin-alert error" role="alert">{formError}</p>}
          <button
            className="order-primary-link whatsapp-link"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Opening WhatsApp…" : "Continue to WhatsApp"}
          </button>
        </form>
        <p className="buy-now-privacy-note">
          Your details and the product image link are prepared for the shop&apos;s WhatsApp chat.
          They are not saved on this website.
        </p>
      </section>
    </div>
  );
}

export default BuyNowForm;
