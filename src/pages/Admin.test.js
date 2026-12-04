import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Admin from "./Admin";

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: "/admin" }),
  Link: ({ children, ...props }) => <a {...props}>{children}</a>,
}));

const response = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

const emptyShopRates = () =>
  response({
    rates: {
      gold24kPerGram: null,
      gold22kPerGram: null,
      silverPerGram: null,
      diamondPerGram: null,
    },
    updatedAt: null,
  });

beforeEach(() => {
  global.fetch = jest.fn();
  mockNavigate.mockClear();
});

test("blocks the dashboard until the backend session is authenticated", async () => {
  global.fetch.mockResolvedValue(
    response({ authenticated: false, csrfToken: "csrf-anon" })
  );

  render(<Admin />);

  expect(await screen.findByLabelText("Email address")).toBeInTheDocument();
  expect(screen.queryByText("Existing products")).not.toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledTimes(1);
});

test("rejects incorrect credentials and sends the CSRF token to the backend", async () => {
  global.fetch
    .mockResolvedValueOnce(
      response({ authenticated: false, csrfToken: "csrf-anon" })
    )
    .mockResolvedValueOnce(
      response({ error: "The email or password is incorrect." }, 401)
    );

  render(<Admin />);
  fireEvent.change(await screen.findByLabelText("Email address"), {
    target: { value: "admin@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "wrong-password" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "The email or password is incorrect."
  );
  expect(global.fetch.mock.calls[1][1].headers["X-CSRF-Token"]).toBe(
    "csrf-anon"
  );
});

test("redirects to the protected dashboard after a successful login", async () => {
  global.fetch
    .mockResolvedValueOnce(
      response({ authenticated: false, csrfToken: "csrf-anon" })
    )
    .mockResolvedValueOnce(
      response({ authenticated: true, csrfToken: "csrf-admin" })
    )
    .mockResolvedValueOnce(response({ products: [] }))
    .mockResolvedValueOnce(emptyShopRates());

  render(<Admin />);
  fireEvent.change(await screen.findByLabelText("Email address"), {
    target: { value: "admin@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "correct-password" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

  expect(await screen.findByText("Admin dashboard")).toBeInTheDocument();
  const dashboardNavigation = screen.getByRole("navigation", {
    name: "Admin dashboard",
  });
  expect(dashboardNavigation.querySelectorAll("a")).toHaveLength(5);
  expect(screen.getByRole("link", { name: "Gold rates" })).toHaveAttribute(
    "href",
    "#gold-rates"
  );
  expect(screen.getByRole("link", { name: "Add product" })).toHaveAttribute(
    "href",
    "#add-product"
  );
  expect(screen.getByRole("link", { name: "Products" })).toHaveAttribute(
    "href",
    "#products"
  );
  expect(screen.getByRole("link", { name: "Customers" })).toHaveAttribute(
    "href",
    "#customer-accounts"
  );
  expect(screen.getByRole("link", { name: /Manage products/ })).toHaveAttribute(
    "href",
    "#products"
  );
  expect(screen.getByText(/Back to website/).closest("a")).toHaveAttribute(
    "to",
    "/"
  );
  expect(mockNavigate).toHaveBeenCalledWith("/admin/dashboard", {
    replace: true,
  });
  expect(screen.queryByText("Existing products")).not.toBeInTheDocument();
});

test("adds products through the authenticated API and supports logout", async () => {
  const product = {
    id: "product-1",
    name: "Gold Ring",
    price: null,
    category: "Ring",
    metal: "Gold",
    audience: "women",
    weightGrams: 4.5,
    imageUrl: "https://images.example/ring.jpg",
  };
  global.fetch
    .mockResolvedValueOnce(response({ authenticated: true, csrfToken: "csrf-admin" }))
    .mockResolvedValueOnce(response({ products: [] }))
    .mockResolvedValueOnce(emptyShopRates())
    .mockResolvedValueOnce(response({ product }, 201))
    .mockResolvedValueOnce(response({}, 204));

  render(<Admin />);
  expect(await screen.findByText("Admin dashboard")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("link", { name: "Add product" }));
  expect(await screen.findByLabelText("Product name")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Product name"), {
    target: { value: "Gold Ring" },
  });
  fireEvent.change(screen.getByLabelText("Jewellery for"), {
    target: { value: product.audience },
  });
  fireEvent.change(screen.getByLabelText("Weight (grams)"), {
    target: { value: String(product.weightGrams) },
  });
  fireEvent.change(screen.getByLabelText("Category"), {
    target: { value: "Ring" },
  });
  const image = new File(["ring"], "ring.jpg", { type: "image/jpeg" });
  fireEvent.change(screen.getByLabelText(/Product image/), {
    target: { files: [image] },
  });
  fireEvent.click(screen.getByRole("button", { name: "Add product" }));

  expect(await screen.findByRole("status")).toHaveTextContent(
    "Gold Ring was added to the published collection."
  );
  fireEvent.click(screen.getByRole("link", { name: "Products" }));
  expect(await screen.findByText("Gold Ring")).toBeInTheDocument();
  expect(screen.getByText("Price on request")).toBeInTheDocument();
  await waitFor(() => {
    expect(global.fetch.mock.calls[3][1].headers["X-CSRF-Token"]).toBe(
      "csrf-admin"
    );
    expect(global.fetch.mock.calls[3][1].body).toBeInstanceOf(FormData);
    expect(global.fetch.mock.calls[3][1].body.get("price")).toBeNull();
    expect(global.fetch.mock.calls[3][1].body.get("audience")).toBe("women");
    expect(global.fetch.mock.calls[3][1].body.get("weightGrams")).toBe("4.5");
  });

  fireEvent.click(screen.getByRole("button", { name: "Log out" }));
  await waitFor(() => {
    expect(screen.getByLabelText("Email address")).toBeInTheDocument();
  });
  expect(global.fetch.mock.calls[4][0]).toBe("/api/auth/logout");
});

test("allows a product to be submitted without an image", async () => {
  const product = {
    id: "product-no-image",
    name: "Plain Gold Ring",
    price: null,
    category: "Ring",
    metal: "Gold",
    audience: "men",
    weightGrams: 6,
    imageUrl: null,
  };
  global.fetch
    .mockResolvedValueOnce(response({ authenticated: true, csrfToken: "csrf-admin" }))
    .mockResolvedValueOnce(response({ products: [] }))
    .mockResolvedValueOnce(emptyShopRates())
    .mockResolvedValueOnce(response({ product }, 201));

  render(<Admin />);
  expect(await screen.findByText("Admin dashboard")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("link", { name: "Add product" }));
  expect(await screen.findByLabelText("Product name")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Product name"), {
    target: { value: product.name },
  });
  fireEvent.change(screen.getByLabelText("Jewellery for"), {
    target: { value: product.audience },
  });
  fireEvent.change(screen.getByLabelText("Weight (grams)"), {
    target: { value: String(product.weightGrams) },
  });
  fireEvent.change(screen.getByLabelText("Category"), {
    target: { value: product.category },
  });
  expect(screen.getByLabelText(/Product image/)).not.toBeRequired();
  fireEvent.click(screen.getByRole("button", { name: "Add product" }));

  expect(await screen.findByRole("status")).toHaveTextContent(
    `${product.name} was added to the published collection.`
  );
  fireEvent.click(screen.getByRole("link", { name: "Products" }));
  expect(await screen.findByText(product.name)).toBeInTheDocument();
  expect(screen.getByText("No image uploaded")).toBeInTheDocument();
});

test("displays actionable Cloudinary errors from product submission", async () => {
  const errorMessage =
    "Cloudinary authentication failed. Check the server Cloudinary configuration.";
  global.fetch
    .mockResolvedValueOnce(response({ authenticated: true, csrfToken: "csrf-admin" }))
    .mockResolvedValueOnce(response({ products: [] }))
    .mockResolvedValueOnce(emptyShopRates())
    .mockResolvedValueOnce(response({ error: errorMessage }, 503));

  render(<Admin />);
  expect(await screen.findByText("Admin dashboard")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("link", { name: "Add product" }));
  expect(await screen.findByLabelText("Product name")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Product name"), {
    target: { value: "Gold Ring" },
  });
  fireEvent.change(screen.getByLabelText("Jewellery for"), {
    target: { value: "women" },
  });
  fireEvent.change(screen.getByLabelText("Weight (grams)"), {
    target: { value: "3.25" },
  });
  fireEvent.change(screen.getByLabelText("Category"), {
    target: { value: "Ring" },
  });
  const image = new File(["ring"], "ring.jpg", { type: "image/jpeg" });
  fireEvent.change(screen.getByLabelText(/Product image/), {
    target: { files: [image] },
  });
  fireEvent.click(screen.getByRole("button", { name: "Add product" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(errorMessage);
});

test("saves all four manual shop rates through the authenticated API", async () => {
  const rates = {
    gold24kPerGram: 9200,
    gold22kPerGram: 8433.33,
    silverPerGram: 118,
    diamondPerGram: 62000,
  };
  global.fetch
    .mockResolvedValueOnce(response({ authenticated: true, csrfToken: "csrf-admin" }))
    .mockResolvedValueOnce(response({ products: [] }))
    .mockResolvedValueOnce(emptyShopRates())
    .mockResolvedValueOnce(response({ rates, updatedAt: "2026-12-01T10:00:00.000Z" }));

  render(<Admin />);
  expect(await screen.findByText("Admin dashboard")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("link", { name: "Gold rates" }));
  fireEvent.change(await screen.findByLabelText("24K Gold (₹/gram)"), {
    target: { value: "9200" },
  });
  fireEvent.change(screen.getByLabelText("22K Gold (₹/gram)"), {
    target: { value: "8433.33" },
  });
  fireEvent.change(screen.getByLabelText("Silver (₹/gram)"), {
    target: { value: "118" },
  });
  fireEvent.change(screen.getByLabelText("Diamond (₹/gram)"), {
    target: { value: "62000" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save shop rates" }));

  expect(await screen.findByRole("status")).toHaveTextContent(
    "Shop rates saved and published."
  );
  expect(global.fetch.mock.calls[3][0]).toBe("/api/admin/gold-rates");
  expect(global.fetch.mock.calls[3][1].headers["X-CSRF-Token"]).toBe(
    "csrf-admin"
  );
  expect(JSON.parse(global.fetch.mock.calls[3][1].body)).toEqual({
    gold24kPerGram: "9200",
    gold22kPerGram: "8433.33",
    silverPerGram: "118",
    diamondPerGram: "62000",
  });
});

test("loads customer account details only after an admin opens the customer section", async () => {
  global.fetch
    .mockResolvedValueOnce(
      response({ authenticated: true, csrfToken: "csrf-admin" })
    )
    .mockResolvedValueOnce(response({ products: [] }))
    .mockResolvedValueOnce(emptyShopRates())
    .mockResolvedValueOnce(
      response({
        users: [
          {
            uid: "customer-1",
            email: "customer@example.com",
            phoneNumber: "+919876543210",
            createdAt: "2026-11-01T10:00:00.000Z",
            lastSignInAt: null,
          },
        ],
        nextPageToken: "next-page",
      })
    )
    .mockResolvedValueOnce(
      response({
        users: [
          {
            uid: "customer-2",
            email: "second@example.com",
            phoneNumber: null,
            createdAt: "2026-11-02T10:00:00.000Z",
            lastSignInAt: "2026-12-01T10:30:00.000Z",
          },
        ],
        nextPageToken: null,
      })
    );

  render(<Admin />);
  expect(await screen.findByText("Admin dashboard")).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledTimes(3);

  fireEvent.click(screen.getByRole("link", { name: "Customers" }));

  expect(await screen.findByRole("table", { name: "Customer accounts" })).toBeInTheDocument();
  expect(screen.queryByText("Admin dashboard")).not.toBeInTheDocument();
  expect(screen.queryByText("Existing products")).not.toBeInTheDocument();
  expect(screen.queryByText("Gold, silver & diamond rates")).not.toBeInTheDocument();
  expect(screen.queryByLabelText("Product name")).not.toBeInTheDocument();
  expect(screen.getByText("customer@example.com")).toBeInTheDocument();
  expect(screen.getByText("+919876543210")).toBeInTheDocument();
  expect(screen.getByText("Never")).toBeInTheDocument();
  expect(screen.getByText(/Passwords are never displayed or stored here/)).toBeInTheDocument();
  expect(global.fetch.mock.calls[3][0]).toBe("/api/admin/users");

  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(await screen.findByText("second@example.com")).toBeInTheDocument();
  expect(global.fetch.mock.calls[4][0]).toBe("/api/admin/users?pageToken=next-page");
});
