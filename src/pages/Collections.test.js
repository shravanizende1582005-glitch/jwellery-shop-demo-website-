import { fireEvent, render, screen, within } from "@testing-library/react";
import Collections from "./Collections";

const mockNavigate = jest.fn();
const mockOpenAuth = jest.fn();
let mockUser = null;

jest.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
}));
jest.mock("../components/UserAuth", () => ({
  useUserAuth: () => ({ user: mockUser, openAuth: mockOpenAuth }),
}));

const response = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

const publishedProduct = {
  id: "firebase-ring",
  name: "Gold Ring",
  price: 25000,
  category: "Ring",
  metal: "Gold",
  audience: "women",
  weightGrams: 4.5,
  description: "A live product from the store.",
  imageUrl: "https://images.example/gold-ring.jpg",
  published: true,
};

beforeEach(() => {
  window.history.replaceState({}, "", "/");
  global.fetch = jest.fn();
  Element.prototype.scrollIntoView = jest.fn();
  mockNavigate.mockClear();
  mockOpenAuth.mockClear();
  mockUser = null;
});

test("shows public products in the matching collection and Buy Now link", async () => {
  global.fetch.mockResolvedValue(
    response({
      products: [
        publishedProduct,
        {
          ...publishedProduct,
          id: "mens-ring",
          name: "Men's Gold Ring",
          audience: "men",
        },
        { ...publishedProduct, name: "Draft Ring", published: false },
      ],
    })
  );
  render(<Collections />);

  fireEvent.click(screen.getAllByRole("button", { name: /explore collection/i })[0]);
  fireEvent.click(screen.getByRole("button", { name: /women's jewellery/i }));
  fireEvent.click(screen.getByRole("button", { name: "Ring" }));

  expect(await screen.findByText("Gold Ring")).toBeInTheDocument();
  expect(screen.queryByText("Men's Gold Ring")).not.toBeInTheDocument();
  expect(screen.queryByText("Draft Ring")).not.toBeInTheDocument();
  expect(screen.getByText("A live product from the store.")).toBeInTheDocument();
  expect(screen.getByText("Weight: 4.5 g")).toBeInTheDocument();
  const buyNowLink = screen.getAllByRole("link", { name: "Buy Now" })[0];
  const message = new URL(buyNowLink.href).searchParams.get("text");
  expect(buyNowLink.href).toContain("wa.me/919503559814");
  expect(message).toContain("Price: ₹25,000");
  expect(message).toContain("Category: Ring");
  expect(message).toContain(
    "\nhttps://images.example/gold-ring.jpg"
  );
  expect(buyNowLink).toHaveAttribute("target", "_blank");
  expect(global.fetch).toHaveBeenCalledWith(
    "/api/products",
    { cache: "no-store" }
  );
});

test("hides the removed live product from Diamond Necklace only", async () => {
  window.history.replaceState(
    {},
    "",
    "/collections?metal=diamond&audience=women&category=Necklace"
  );
  global.fetch.mockResolvedValue(
    response({
      products: [
        {
          ...publishedProduct,
          id: "f75f3850-d498-4fef-b05c-84274dd526e8",
          name: "necklace",
          category: "Necklace",
          metal: "Diamond",
          audience: "women",
        },
      ],
    })
  );
  render(<Collections />);

  expect(await screen.findByText("Necklace Design 01")).toBeInTheDocument();
  expect(screen.queryByText("necklace")).not.toBeInTheDocument();
});

test("shows unpriced products as price on request with their weight", async () => {
  global.fetch.mockResolvedValue(
    response({
      products: [
        {
          ...publishedProduct,
          name: "Men's Gold Ring",
          price: null,
          audience: "men",
          weightGrams: 6,
        },
      ],
    })
  );
  render(<Collections />);

  fireEvent.click(screen.getAllByRole("button", { name: /explore collection/i })[0]);
  fireEvent.click(screen.getByRole("button", { name: "Men's Jewellery" }));
  fireEvent.click(screen.getByRole("button", { name: "Ring" }));

  expect(await screen.findByText("Men's Gold Ring")).toBeInTheDocument();
  expect(screen.getByText("Weight: 6 g")).toBeInTheDocument();
  expect(screen.getAllByText("Price on request").length).toBeGreaterThan(0);
  const buyNowLink = screen.getAllByRole("link", { name: "Buy Now" })[0];
  expect(new URL(buyNowLink.href).searchParams.get("text")).toContain(
    "Price: Price on request"
  );
});

test("shows public products without images in the existing collection", async () => {
  global.fetch.mockResolvedValue(
    response({
      products: [{ ...publishedProduct, imageUrl: null }],
    })
  );
  render(<Collections />);

  fireEvent.click(screen.getAllByRole("button", { name: /explore collection/i })[0]);
  fireEvent.click(screen.getByRole("button", { name: /women's jewellery/i }));
  fireEvent.click(screen.getByRole("button", { name: "Ring" }));

  expect(await screen.findByText("Gold Ring")).toBeInTheDocument();
  expect(screen.getByText("Image not uploaded")).toBeInTheDocument();
  const buyNowLink = screen.getAllByRole("link", { name: "Buy Now" })[0];
  expect(new URL(buyNowLink.href).searchParams.get("text")).toContain(
    "productId=firebase-ring"
  );
});

test("requires sign-in before opening Buy Now or Enquire Now actions", async () => {
  global.fetch.mockResolvedValue(
    response({
      products: [publishedProduct],
    })
  );
  render(<Collections />);

  fireEvent.click(screen.getAllByRole("button", { name: /explore collection/i })[0]);
  fireEvent.click(screen.getByRole("button", { name: /women's jewellery/i }));
  fireEvent.click(screen.getByRole("button", { name: "Ring" }));

  const buyNowLink = (await screen.findAllByRole("link", { name: "Buy Now" }))[0];
  const buyClick = new MouseEvent("click", { bubbles: true, cancelable: true });
  fireEvent(buyNowLink, buyClick);
  expect(buyClick.defaultPrevented).toBe(true);
  fireEvent.click(screen.getAllByRole("button", { name: "Enquire Now" })[0]);

  expect(mockOpenAuth).toHaveBeenCalledTimes(2);
  expect(mockNavigate).not.toHaveBeenCalled();
});

test("opens a Buy Now form with the selected live product for signed-in users", async () => {
  mockUser = {
    displayName: "A Customer",
    phoneNumber: "+919876543210",
  };
  global.fetch.mockResolvedValueOnce(response({ products: [publishedProduct] }));
  render(<Collections />);

  fireEvent.click(screen.getAllByRole("button", { name: /explore collection/i })[0]);
  fireEvent.click(screen.getByRole("button", { name: /women's jewellery/i }));
  fireEvent.click(screen.getByRole("button", { name: "Ring" }));
  expect(await screen.findByText("Gold Ring")).toBeInTheDocument();
  const buyNowLink = (await screen.findAllByRole("link", { name: "Buy Now" }))[0];
  fireEvent.click(buyNowLink);

  const buyNowDialog = await screen.findByRole("dialog", {
    name: "Complete your order details",
  });
  expect(buyNowDialog).toBeInTheDocument();
  expect(within(buyNowDialog).getByRole("img", { name: "Gold Ring" })).toHaveAttribute(
    "src",
    publishedProduct.imageUrl
  );
  expect(screen.getByLabelText("Full name")).toHaveValue("A Customer");
  expect(screen.getByLabelText("Phone number")).toHaveValue("+919876543210");
  expect(global.fetch).toHaveBeenCalledTimes(1);
});

test("opens product-specific collection links at the matching product", async () => {
  window.history.pushState(
    {},
    "",
    "/collections?metal=gold&audience=women&category=Ring&productId=firebase-ring"
  );
  global.fetch.mockResolvedValue(
    response({
      products: [publishedProduct],
    })
  );

  render(<Collections />);

  expect(await screen.findByText("Gold Ring")).toBeInTheDocument();
  expect(document.getElementById("product-firebase-ring")).toBeInTheDocument();
  expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
});
