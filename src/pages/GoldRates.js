import { useCallback, useEffect, useState } from "react";
import "./GoldRates.css";

const REFRESH_INTERVAL_MS = 10000;
const rateCards = [
  { field: "gold24kPerGram", label: "24K Gold" },
  { field: "gold22kPerGram", label: "22K Gold" },
  { field: "silverPerGram", label: "Silver" },
  { field: "diamondPerGram", label: "Diamond" },
];

function formatRupees(amount) {
  if (!Number.isFinite(amount) || amount <= 0) return "Not set yet";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatUpdatedAt(value) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}

function GoldRates() {
  const [rates, setRates] = useState(null);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadRates = useCallback(async (signal) => {
    try {
      const response = await fetch("/api/gold-rates", {
        signal,
        cache: "no-store",
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Shop rates could not be loaded.");
      }
      if (!payload.rates || typeof payload.rates !== "object") {
        throw new Error("The shop-rate response is invalid.");
      }
      if (signal?.aborted) return;
      setRates(payload.rates);
      setUpdatedAt(payload.updatedAt || null);
      setError("");
    } catch (requestError) {
      if (requestError.name !== "AbortError" && !signal?.aborted) {
        setError("Shop rates are temporarily unavailable. Please try again later.");
      }
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadRates(controller.signal);
    const intervalId = window.setInterval(
      () => loadRates(controller.signal),
      REFRESH_INTERVAL_MS
    );
    return () => {
      window.clearInterval(intervalId);
      controller.abort();
    };
  }, [loadRates]);

  const hasRates =
    rates && rateCards.some(({ field }) => Number(rates[field]) > 0);

  return (
    <main className="gold-rates-page">
      <section className="gold-rates-panel">
        <p className="gold-rates-eyebrow">OUR SHOP RATES</p>
        <h1>Gold, Silver &amp; Diamond Rates</h1>
        <p className="gold-rates-intro">
          Rates are set by our shop and shown per gram.
        </p>

        <div className="gold-rates-status" aria-live="polite">
          {isLoading && !rates ? (
            <p>Loading shop rates…</p>
          ) : updatedAt ? (
            <p>Last updated {formatUpdatedAt(updatedAt)} IST</p>
          ) : rates ? (
            <p>Shop rates have not been entered yet.</p>
          ) : (
            <p>Rates are unavailable.</p>
          )}
        </div>

        {error && (
          <p className="gold-rates-error" role="alert">
            {error}
          </p>
        )}

        {rates ? (
          <div className="gold-rates-grid">
            {rateCards.map(({ field, label }) => (
              <article className="gold-rate-card" key={field}>
                <p>{label}</p>
                <h2>{formatRupees(Number(rates[field]))}</h2>
                <span>per gram</span>
              </article>
            ))}
          </div>
        ) : null}

        {rates && !hasRates && (
          <p className="gold-rates-loading" role="status">
            The shop will display its rates here after they are entered.
          </p>
        )}
      </section>
    </main>
  );
}

export default GoldRates;
