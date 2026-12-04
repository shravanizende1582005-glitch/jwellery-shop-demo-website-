import { fireEvent, render, screen } from "@testing-library/react";
jest.mock("react-router-dom", () => ({
  Link: () => null,
  useLocation: () => ({
    state: {
      product: "Rings Design 01",
      metal: "Gold",
      category: "Rings",
      image: "/images/ring-design-01.jpg",
    },
  }),
}));

import Enquire from "./Enquire";

test("opens a direct WhatsApp chat with customization text and image link", () => {
  const openWindow = jest.spyOn(window, "open").mockImplementation(() => null);
  render(<Enquire />);

  expect(
    screen.queryByRole("button", { name: /share image and enquiry/i })
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("link", { name: /open whatsapp chat/i })
  ).not.toBeInTheDocument();

  fireEvent.change(screen.getByLabelText(/desired weight/i), {
    target: { value: "10.5" },
  });
  fireEvent.change(screen.getByLabelText(/your budget/i), {
    target: { value: "50000" },
  });
  fireEvent.click(
    screen.getByRole("button", { name: /send customization request/i })
  );

  expect(openWindow).toHaveBeenCalledTimes(1);
  const whatsappUrl = openWindow.mock.calls[0][0];
  const message = new URL(whatsappUrl).searchParams.get("text");

  expect(whatsappUrl).toContain("wa.me/919503559814");
  expect(message).toBe(
    [
      "Hello, I would like to enquire about Gold Rings Design 01.",
      "",
      "https://jwellery-shop-demo-website.vercel.app/images/ring-design-01.jpg",
      "",
      "Desired weight: 10.5 grams",
      "Budget: ₹50000",
    ].join("\n")
  );
  openWindow.mockRestore();
});
