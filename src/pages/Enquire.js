import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./Order.css";

const whatsappNumber = "919503559814";

function Enquire() {
  const { state } = useLocation();
  const [imageFile, setImageFile] = useState(null);
  const product = state?.product || "a jewellery design";
  const itemDetails = [state?.metal, state?.category]
    .filter(Boolean)
    .join(" ");
  const message = `Hello, I would like to enquire about ${state?.metal ? `${state.metal} ` : ""}${product}.`;
  const imageUrl = state?.image
    ? new URL(state.image, window.location.origin).href
    : "";
  const whatsappMessage = imageUrl ? `${message}\n\n${imageUrl}` : message;
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  useEffect(() => {
    if (!state?.image) return undefined;

    let isMounted = true;
    fetch(state.image)
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load product image");
        return response.blob();
      })
      .then((blob) => {
        const type = blob.type || "image/jpeg";
        const extension = type.split("/")[1]?.split("+")[0] || "jpg";
        const filename = `${product.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.${extension}`;
        if (isMounted) setImageFile(new File([blob], filename, { type }));
      })
      .catch(() => {
        if (isMounted) setImageFile(null);
      });

    return () => {
      isMounted = false;
    };
  }, [product, state?.image]);

  const shareData = imageFile ? { files: [imageFile] } : null;
  const canShareImage =
    shareData &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare(shareData);

  return (
    <main className="order-page">
      <section className="order-panel enquiry-panel">
        <p className="order-eyebrow">PERSONAL JEWELLERY ASSISTANCE</p>
        <h1>Ask us on WhatsApp</h1>
        <p className="order-intro">
          Message Ramesh Kumar Pukharaj Porwal Jewellers about your selection.
        </p>

        <div className="enquiry-selection">
          <span>YOUR SELECTION</span>
          {state?.image && (
            <img className="enquiry-product-image" src={state.image} alt={product} />
          )}
          <h2>{product}</h2>
          {itemDetails && <p>{itemDetails}</p>}
        </div>

        <p className="enquiry-phone">+91 95035 59814</p>
        {canShareImage && (
          <button
            className="order-primary-link whatsapp-link"
            type="button"
            onClick={() =>
              navigator
                .share({ files: [imageFile], text: message, title: product })
                .catch(() => {})
            }
          >
            Share image and enquiry
          </button>
        )}
        <a
          className="order-primary-link whatsapp-link direct-whatsapp-link"
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
        >
          Open WhatsApp chat
        </a>
        <Link className="order-back-link" to="/collections">
          Back to collections
        </Link>
      </section>
    </main>
  );
}

export default Enquire;