import { fireEvent, render, screen } from "@testing-library/react";
import BuyNowForm from "./BuyNowForm";

const product = {
  id: "ring-1",
  name: "Gold Ring",
  price: 25000,
  category: "Ring",
  metal: "Gold",
  weightGrams: 4.5,
  image: "https://images.example/gold-ring.jpg",
};
const user = {
  displayName: "A Customer",
  phoneNumber: "+919876543210",
};

function completeDeliveryForm() {
  fireEvent.change(screen.getByLabelText("Delivery address"), {
    target: { value: "12 Market Road" },
  });
  fireEvent.change(screen.getByLabelText("City"), {
    target: { value: "Pune" },
  });
  fireEvent.change(screen.getByLabelText("PIN code"), {
    target: { value: "411001" },
  });
  fireEvent.change(screen.getByLabelText("Quantity"), {
    target: { value: "2" },
  });
  fireEvent.change(
    screen.getByLabelText("Size (enter “Free Size” if applicable)"),
    { target: { value: "Free Size" } }
  );
}

test("opens the configured admin WhatsApp chat with an image link and order details", () => {
  const onClose = jest.fn();
  const onOpenWhatsApp = jest.fn();
  render(
    <BuyNowForm
      product={product}
      productUrl="https://shop.example/collections"
      user={user}
      onClose={onClose}
      onOpenWhatsApp={onOpenWhatsApp}
    />
  );

  expect(screen.getByRole("img", { name: "Gold Ring" })).toHaveAttribute(
    "src",
    product.image
  );
  completeDeliveryForm();
  fireEvent.click(screen.getByRole("button", { name: "Continue to WhatsApp" }));

  expect(onOpenWhatsApp).toHaveBeenCalledTimes(1);
  const url = new URL(onOpenWhatsApp.mock.calls[0][0]);
  const message = url.searchParams.get("text");
  expect(url.href).toContain("wa.me/919503559814");
  expect(message).toContain(`\n${product.image}`);
  expect(message).not.toContain("Product page:");
  expect(message).toContain("Customer name: A Customer");
  expect(message).toContain("Phone: +919876543210");
  expect(message).toContain("Delivery address: 12 Market Road");
  expect(message).toContain("City: Pune");
  expect(message).toContain("PIN code: 411001");
  expect(message).toContain("Quantity: 2");
  expect(message).toContain("Size: Free Size");
  expect(onClose).not.toHaveBeenCalled();
});

test("opens the configured admin chat with the product link when no image is available", () => {
  const onOpenWhatsApp = jest.fn();
  render(
    <BuyNowForm
      product={{ ...product, image: null }}
      productUrl="https://shop.example/collections?productId=ring-1"
      user={user}
      onClose={jest.fn()}
      onOpenWhatsApp={onOpenWhatsApp}
    />
  );

  expect(screen.getByText("No product photo")).toBeInTheDocument();
  expect(screen.getByText(/product link instead/i)).toBeInTheDocument();
  completeDeliveryForm();
  fireEvent.click(screen.getByRole("button", { name: "Continue to WhatsApp" }));

  expect(onOpenWhatsApp).toHaveBeenCalledTimes(1);
  const url = new URL(onOpenWhatsApp.mock.calls[0][0]);
  expect(url.href).toContain("wa.me/919503559814");
  expect(url.searchParams.get("text")).toContain(
    "Product page: https://shop.example/collections?productId=ring-1"
  );
});
