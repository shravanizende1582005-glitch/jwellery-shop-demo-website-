import { SITE_ORIGIN } from "./siteOrigin";

const shopWhatsappNumber = "919503559814";

export function buildBuyNowMessage(product, pageUrl, customerDetails = {}) {
  const price = Number(product.price);
  const displayPrice =
    Number.isFinite(price) && price > 0
      ? new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(price)
      : "Price on request";
  const message = [
    "Hello, I am interested in this jewellery product.",
    `Product: ${product.name}`,
    `Price: ${displayPrice}`,
    `Category: ${product.category}`,
    ...(product.metal ? [`Metal: ${product.metal}`] : []),
    ...(customerDetails.name ? [`Customer name: ${customerDetails.name}`] : []),
    ...(customerDetails.phone ? [`Phone: ${customerDetails.phone}`] : []),
    ...(customerDetails.address ? [`Delivery address: ${customerDetails.address}`] : []),
    ...(customerDetails.city ? [`City: ${customerDetails.city}`] : []),
    ...(customerDetails.pincode ? [`PIN code: ${customerDetails.pincode}`] : []),
    ...(customerDetails.quantity ? [`Quantity: ${customerDetails.quantity}`] : []),
    ...(customerDetails.size ? [`Size: ${customerDetails.size}`] : []),
    ...(product.image
      ? ["", new URL(product.image, SITE_ORIGIN).href]
      : pageUrl
        ? [`Product page: ${pageUrl}`]
        : []),
  ].join("\n");
  return message;
}

export function buildBuyNowUrl(product, pageUrl, customerDetails) {
  const message = buildBuyNowMessage(product, pageUrl, customerDetails);
  return `https://wa.me/${shopWhatsappNumber}?text=${encodeURIComponent(message)}`;
}
