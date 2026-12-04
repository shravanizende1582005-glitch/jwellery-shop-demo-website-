import { buildBuyNowUrl } from "./whatsapp";

test("builds a WhatsApp Buy Now link with the product and collection details", () => {
  const url = new URL(
    buildBuyNowUrl(
      { name: "Gold Ring", price: 25000, category: "Ring" },
      "https://shop.example/collections"
    )
  );

  expect(url.pathname).toBe("/919503559814");
  expect(url.searchParams.get("text")).toContain("Product: Gold Ring");
  expect(url.searchParams.get("text")).toContain("Price: ₹25,000");
  expect(url.searchParams.get("text")).toContain("Category: Ring");
  expect(url.searchParams.get("text")).toContain(
    "Product page: https://shop.example/collections"
  );
});

test("uses a price-on-request message when a product has no listed price", () => {
  const url = new URL(
    buildBuyNowUrl({ name: "Design 01", category: "Bracelet" }, "")
  );

  expect(url.searchParams.get("text")).toContain("Price: Price on request");
  expect(url.searchParams.get("text")).not.toContain("Product page:");
});

test("resolves a relative product image against the public site origin", () => {
  const url = new URL(
    buildBuyNowUrl(
      { name: "Earrings Design 01", category: "Earrings", image: "/images/goldearingwomen1.jpg" },
      "http://localhost:5000/collections?productId=earrings-01"
    )
  );
  const message = url.searchParams.get("text");

  expect(message).toContain(
    "\nhttps://jwellery-shop-demo-website.vercel.app/images/goldearingwomen1.jpg"
  );
  expect(message).not.toContain("localhost:5000");
});

test("adds customer delivery details to the WhatsApp order message", () => {
  const url = new URL(
    buildBuyNowUrl(
      { name: "Gold Ring", price: 25000, category: "Ring", metal: "Gold" },
      "https://shop.example/collections",
      {
        name: "A Customer",
        phone: "+919876543210",
        address: "12 Market Road",
        city: "Pune",
        pincode: "411001",
        quantity: "2",
        size: "Free Size",
      }
    )
  );
  const message = url.searchParams.get("text");

  expect(message).toContain("Metal: Gold");
  expect(message).toContain("Customer name: A Customer");
  expect(message).toContain("Phone: +919876543210");
  expect(message).toContain("Delivery address: 12 Market Road");
  expect(message).toContain("City: Pune");
  expect(message).toContain("PIN code: 411001");
  expect(message).toContain("Quantity: 2");
  expect(message).toContain("Size: Free Size");
});
