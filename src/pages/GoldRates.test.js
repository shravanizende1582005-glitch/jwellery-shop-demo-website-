import { render, screen } from "@testing-library/react";
import GoldRates from "./GoldRates";

const response = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

test("shows shop-entered gold, silver, and diamond rates from the backend", async () => {
  global.fetch = jest.fn().mockResolvedValue(
    response({
      rates: {
        gold24kPerGram: 9200,
        gold22kPerGram: 8433.33,
        silverPerGram: 118,
        diamondPerGram: 62000,
      },
      updatedAt: "2026-12-01T10:00:00.000Z",
    })
  );

  render(<GoldRates />);

  expect(
    await screen.findByRole("heading", { name: "Gold, Silver & Diamond Rates" })
  ).toBeInTheDocument();
  expect(await screen.findByText("₹9,200.00")).toBeInTheDocument();
  expect(screen.getByText("₹8,433.33")).toBeInTheDocument();
  expect(screen.getByText("₹118.00")).toBeInTheDocument();
  expect(screen.getByText("₹62,000.00")).toBeInTheDocument();
  expect(screen.getByText(/Last updated/)).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith(
    "/api/gold-rates",
    expect.objectContaining({ cache: "no-store" })
  );
  expect(screen.queryByText(/GoldAPI|Frankfurter|international spot prices/i)).not.toBeInTheDocument();
});

test("does not display invented rates before the admin enters them", async () => {
  global.fetch = jest.fn().mockResolvedValue(
    response({
      rates: {
        gold24kPerGram: null,
        gold22kPerGram: null,
        silverPerGram: null,
        diamondPerGram: null,
      },
      updatedAt: null,
    })
  );

  render(<GoldRates />);

  expect(await screen.findByText("Shop rates have not been entered yet.")).toBeInTheDocument();
  expect(screen.getAllByText("Not set yet")).toHaveLength(4);
});

test("shows a clear error if shop rates cannot be loaded", async () => {
  global.fetch = jest.fn().mockResolvedValue(
    response({ error: "Shop rates are temporarily unavailable." }, 503)
  );

  render(<GoldRates />);

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Shop rates are temporarily unavailable. Please try again later."
  );
});
