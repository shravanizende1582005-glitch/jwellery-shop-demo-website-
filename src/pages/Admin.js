import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Admin.css";

const categories = [
  "Bracelet",
  "Ring",
  "Chain",
  "Earbali",
  "Kada",
  "Mangalsutra",
  "Earrings",
  "Bangles",
  "Nosepin",
  "Necklace",
  "Painjain",
  "Jodvi",
];
const metals = ["Gold", "Diamond", "Silver"];
const goldRateFields = [
  { name: "gold24kPerGram", label: "24K Gold (₹/gram)" },
  { name: "gold22kPerGram", label: "22K Gold (₹/gram)" },
  { name: "silverPerGram", label: "Silver (₹/gram)" },
  { name: "diamondPerGram", label: "Diamond (₹/gram)" },
];
const emptyGoldRates = {
  gold24kPerGram: "",
  gold22kPerGram: "",
  silverPerGram: "",
  diamondPerGram: "",
};

async function requestApi(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.csrfToken) headers["X-CSRF-Token"] = options.csrfToken;
  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(url, {
    credentials: "include",
    ...options,
    headers,
  });
  if (response.status === 204) return {};
  let payload = {};
  try {
    payload = await response.json();
  } catch (error) {
    if (response.ok) throw new Error("The admin server returned an invalid response.");
  }
  if (!response.ok) {
    throw new Error(payload.error || "The request could not be completed.");
  }
  return payload;
}

function formatPrice(value) {
  const price = Number(value);
  if (!Number.isFinite(price) || price <= 0) return "Price on request";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

function formatProductDetails(product) {
  const audience =
    product.audience === "men"
      ? "Men’s"
      : product.audience === "women"
        ? "Women’s"
        : null;
  const weight =
    Number.isFinite(Number(product.weightGrams)) && Number(product.weightGrams) > 0
      ? `${Number(product.weightGrams).toLocaleString("en-IN", {
          maximumFractionDigits: 3,
        })} g`
      : null;
  return [audience, product.category, product.metal, weight]
    .filter(Boolean)
    .join(" · ");
}

function formatAdminDate(value) {
  if (!value) return "Never";
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return "Unavailable";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(timestamp);
}

function Admin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [csrfToken, setCsrfToken] = useState("");
  const [sessionError, setSessionError] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [products, setProducts] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [productsError, setProductsError] = useState("");
  const [customers, setCustomers] = useState([]);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
  const [customersError, setCustomersError] = useState("");
  const [customersLoaded, setCustomersLoaded] = useState(false);
  const [customersNextPageToken, setCustomersNextPageToken] = useState("");
  const [customerPageTokens, setCustomerPageTokens] = useState([""]);
  const [customerPageIndex, setCustomerPageIndex] = useState(0);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [goldRates, setGoldRates] = useState(emptyGoldRates);
  const [goldRatesError, setGoldRatesError] = useState("");
  const [goldRatesNotice, setGoldRatesNotice] = useState("");
  const [isLoadingGoldRates, setIsLoadingGoldRates] = useState(false);
  const [isSavingGoldRates, setIsSavingGoldRates] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);
  const productFormRef = useRef(null);

  const checkSession = useCallback(async () => {
    setIsCheckingSession(true);
    setSessionError("");
    try {
      const sessionInfo = await requestApi("/api/auth/session");
      setCsrfToken(sessionInfo.csrfToken || "");
      setIsAuthenticated(sessionInfo.authenticated === true);
    } catch (error) {
      setSessionError(
        "The admin service is unavailable. Start the backend and check its Firebase configuration."
      );
    } finally {
      setIsCheckingSession(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (isCheckingSession || sessionError) return;
    if (isAuthenticated && location.pathname === "/admin") {
      navigate("/admin/dashboard", { replace: true });
    } else if (!isAuthenticated && location.pathname === "/admin/dashboard") {
      navigate("/admin", { replace: true });
    }
  }, [isAuthenticated, isCheckingSession, location.pathname, navigate, sessionError]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let active = true;
    setIsLoadingProducts(true);
    setProductsError("");
    requestApi("/api/admin/products")
      .then(({ products: loadedProducts }) => {
        if (active) setProducts(Array.isArray(loadedProducts) ? loadedProducts : []);
      })
      .catch((error) => {
        if (active) setProductsError(error.message);
      })
      .finally(() => {
        if (active) setIsLoadingProducts(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let active = true;
    setIsLoadingGoldRates(true);
    setGoldRatesError("");
    requestApi("/api/admin/gold-rates")
      .then(({ rates }) => {
        if (!rates || typeof rates !== "object") {
          throw new Error("The admin server returned invalid shop rates.");
        }
        if (active) {
          setGoldRates(
            Object.fromEntries(
              goldRateFields.map(({ name }) => [
                name,
                rates[name] == null ? "" : String(rates[name]),
              ])
            )
          );
        }
      })
      .catch((error) => {
        if (active) setGoldRatesError(error.message);
      })
      .finally(() => {
        if (active) setIsLoadingGoldRates(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const handleSignIn = async (event) => {
    event.preventDefault();
    setFormError("");
    setNotice("");
    setIsSigningIn(true);
    const formData = new FormData(event.currentTarget);
    try {
      const result = await requestApi("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(formData.get("email") || "").trim(),
          password: String(formData.get("password") || ""),
        }),
        csrfToken,
      });
      setCsrfToken(result.csrfToken);
      setIsAuthenticated(true);
    } catch (error) {
      setFormError(error.message);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSaveGoldRates = async (event) => {
    event.preventDefault();
    setGoldRatesError("");
    setGoldRatesNotice("");
    setIsSavingGoldRates(true);
    const formData = new FormData(event.currentTarget);
    const rates = Object.fromEntries(
      goldRateFields.map(({ name }) => [name, String(formData.get(name) || "").trim()])
    );
    try {
      const saved = await requestApi("/api/admin/gold-rates", {
        method: "POST",
        body: JSON.stringify(rates),
        csrfToken,
      });
      setGoldRates(
        Object.fromEntries(
          goldRateFields.map(({ name }) => [
            name,
            saved.rates[name] == null ? "" : String(saved.rates[name]),
          ])
        )
      );
      setGoldRatesNotice("Shop rates saved and published.");
    } catch (error) {
      setGoldRatesError(error.message);
    } finally {
      setIsSavingGoldRates(false);
    }
  };

  const handleSignOut = async () => {
    setFormError("");
    setIsSigningOut(true);
    try {
      await requestApi("/api/auth/logout", {
        method: "POST",
        csrfToken,
      });
      setIsAuthenticated(false);
      setCsrfToken("");
      setProducts([]);
      setGoldRates(emptyGoldRates);
      setCustomers([]);
      setCustomersLoaded(false);
      setCustomersNextPageToken("");
      setCustomerPageTokens([""]);
      setCustomerPageIndex(0);
      setNotice("");
      setGoldRatesNotice("");
    } catch (error) {
      setFormError(error.message);
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleAddProduct = async (event) => {
    event.preventDefault();
    setFormError("");
    setNotice("");
    setIsSavingProduct(true);
    const form = event.currentTarget;
    try {
      const { product } = await requestApi("/api/admin/products", {
        method: "POST",
        body: new FormData(form),
        csrfToken,
      });
      setProducts((current) => [product, ...current]);
      form.reset();
      setNotice(`${product.name} was added to the published collection.`);
    } catch (error) {
      setFormError(error.message);
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.name}" from the collection?`)) return;
    setFormError("");
    setNotice("");
    setDeletingId(product.id);
    try {
      const result = await requestApi(
        `/api/admin/products/${encodeURIComponent(product.id)}`,
        { method: "DELETE", csrfToken }
      );
      setProducts((current) => current.filter((item) => item.id !== product.id));
      setNotice(
        result.imageCleanupWarning
          ? `${product.name} was deleted, but its stored image could not be removed.`
          : `${product.name} was deleted from the collection.`
      );
    } catch (error) {
      setFormError(error.message);
    } finally {
      setDeletingId("");
    }
  };

  const loadCustomers = async (pageToken = "", pageIndex = 0) => {
    setIsLoadingCustomers(true);
    setCustomersError("");
    try {
      const query = pageToken
        ? `?pageToken=${encodeURIComponent(pageToken)}`
        : "";
      const result = await requestApi(`/api/admin/users${query}`);
      if (!Array.isArray(result.users)) {
        throw new Error("The admin server returned invalid customer accounts.");
      }
      setCustomers(result.users);
      setCustomersNextPageToken(result.nextPageToken || "");
      setCustomersLoaded(true);
      setCustomerPageIndex(pageIndex);
    } catch (error) {
      setCustomersError(error.message);
    } finally {
      setIsLoadingCustomers(false);
    }
  };

  const handleOpenCustomers = () => {
    if (!customersLoaded && !isLoadingCustomers) loadCustomers();
  };

  const handleSectionClick = (event, section) => {
    event.preventDefault();
    setActiveSection(section);
    if (section === "customer-accounts") handleOpenCustomers();
  };

  const handlePreviousCustomerPage = () => {
    if (customerPageIndex === 0 || isLoadingCustomers) return;
    const previousIndex = customerPageIndex - 1;
    setCustomerPageIndex(previousIndex);
    loadCustomers(customerPageTokens[previousIndex], previousIndex);
  };

  const handleNextCustomerPage = () => {
    if (!customersNextPageToken || isLoadingCustomers) return;
    const nextIndex = customerPageIndex + 1;
    const nextTokens = [
      ...customerPageTokens.slice(0, nextIndex),
      customersNextPageToken,
    ];
    setCustomerPageTokens(nextTokens);
    setCustomerPageIndex(nextIndex);
    loadCustomers(customersNextPageToken, nextIndex);
  };

  if (isCheckingSession) {
    return (
      <div className="admin-screen" role="status">
        <section className="admin-loading-card">
          <span className="admin-spinner" aria-hidden="true" />
          <p>Checking secure admin session…</p>
        </section>
      </div>
    );
  }

  if (sessionError) {
    return (
      <div className="admin-screen">
        <section className="admin-login-card">
          <Brand />
          <p className="admin-eyebrow">PRIVATE STORE MANAGEMENT</p>
          <h1>Admin service unavailable</h1>
          <p className="admin-description">{sessionError}</p>
          <button className="admin-primary-button" type="button" onClick={checkSession}>
            Try again
          </button>
          <Link className="admin-return-link" to="/">Return to website</Link>
        </section>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="admin-screen">
        <section className="admin-login-card">
          <Brand />
          <p className="admin-eyebrow">PRIVATE STORE MANAGEMENT</p>
          <h1>Welcome back</h1>
          <p className="admin-description">
            Sign in to manage your jewellery collection.
          </p>
          <form className="admin-login-form" onSubmit={handleSignIn}>
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="username"
                required
              />
            </label>
            <label>
              Password
              <span className="admin-password-field">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </span>
            </label>
            {formError && <p className="admin-alert error" role="alert">{formError}</p>}
            <button className="admin-primary-button" type="submit" disabled={isSigningIn}>
              {isSigningIn ? "Signing in…" : "Sign in"}
            </button>
          </form>
          <Link className="admin-return-link" to="/">Return to website</Link>
        </section>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <Brand />
        <button
          className="admin-logout-button"
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
        >
          {isSigningOut ? "Signing out…" : "Log out"}
        </button>
      </header>

      <nav className="admin-navigation" aria-label="Admin dashboard">
        <a
          href="#overview"
          aria-current={activeSection === "overview" ? "page" : undefined}
          onClick={(event) => handleSectionClick(event, "overview")}
        >
          Overview
        </a>
        <a
          href="#gold-rates"
          aria-current={activeSection === "gold-rates" ? "page" : undefined}
          onClick={(event) => handleSectionClick(event, "gold-rates")}
        >
          Gold rates
        </a>
        <a
          href="#add-product"
          aria-current={activeSection === "add-product" ? "page" : undefined}
          onClick={(event) => handleSectionClick(event, "add-product")}
        >
          Add product
        </a>
        <a
          href="#products"
          aria-current={activeSection === "products" ? "page" : undefined}
          onClick={(event) => handleSectionClick(event, "products")}
        >
          Products
        </a>
        <a
          href="#customer-accounts"
          aria-current={activeSection === "customer-accounts" ? "page" : undefined}
          onClick={(event) => handleSectionClick(event, "customer-accounts")}
        >
          Customers
        </a>
      </nav>

      <div className="admin-content">
        {activeSection === "overview" && (
          <>
            <section className="admin-page-heading" id="overview">
          <div>
            <p className="admin-eyebrow">STORE OVERVIEW</p>
            <h1>Admin dashboard</h1>
            <p className="admin-description">
              Manage your jewellery collection and customer-facing shop rates.
            </p>
          </div>
          <span className="admin-product-count">
            {products.length} {products.length === 1 ? "product" : "products"}
          </span>
        </section>

            <div className="admin-overview-grid">
          <a
            className="admin-overview-card"
            href="#products"
            onClick={(event) => handleSectionClick(event, "products")}
          >
            <span className="admin-overview-label">LIVE CATALOGUE</span>
            <strong>{isLoadingProducts ? "…" : products.length}</strong>
            <span className="admin-overview-link">Manage products <span aria-hidden="true">→</span></span>
          </a>
          <a
            className="admin-overview-card"
            href="#gold-rates"
            onClick={(event) => handleSectionClick(event, "gold-rates")}
          >
            <span className="admin-overview-label">SHOP RATES</span>
            <strong>
              {isLoadingGoldRates
                ? "Loading"
                : goldRates.gold24kPerGram
                  ? `${formatPrice(goldRates.gold24kPerGram)} / g`
                  : "Set rates"}
            </strong>
            <span className="admin-overview-link">Update customer rates <span aria-hidden="true">→</span></span>
          </a>
          <a
            className="admin-overview-card"
            href="#add-product"
            onClick={(event) => handleSectionClick(event, "add-product")}
          >
            <span className="admin-overview-label">COLLECTION</span>
            <strong>Add a product</strong>
            <span className="admin-overview-link">Publish a new arrival <span aria-hidden="true">→</span></span>
          </a>
        </div>
            <Link className="admin-mobile-back-link" to="/">
              <span aria-hidden="true">←</span> Back to website
            </Link>
          </>
        )}

        {activeSection === "gold-rates" && (
        <section className="admin-card" id="gold-rates">
          <div className="admin-section-heading">
            <div>
              <p className="admin-eyebrow">SHOP RATES</p>
              <h2>Gold, silver &amp; diamond rates</h2>
              <p className="admin-description">
                Enter your shop&apos;s rate per gram in rupees. Customers will see these values on the Gold Rates page.
              </p>
            </div>
          </div>
          {goldRatesError && <p className="admin-alert error" role="alert">{goldRatesError}</p>}
          {goldRatesNotice && <p className="admin-alert success" role="status">{goldRatesNotice}</p>}
          {isLoadingGoldRates ? (
            <div className="admin-empty-state" role="status">
              <span className="admin-spinner" aria-hidden="true" />
              <p>Loading shop rates…</p>
            </div>
          ) : (
            <form className="admin-product-form" onSubmit={handleSaveGoldRates}>
              <div className="admin-form-row">
                {goldRateFields.map(({ name, label }) => (
                  <label key={name}>
                    {label}
                    <input
                      name={name}
                      type="number"
                      min="0.01"
                      max="10000000"
                      step="0.01"
                      value={goldRates[name]}
                      onChange={(event) =>
                        setGoldRates((current) => ({
                          ...current,
                          [name]: event.target.value,
                        }))
                      }
                      required
                    />
                  </label>
                ))}
              </div>
              <button
                className="admin-primary-button admin-add-button"
                type="submit"
                disabled={isSavingGoldRates}
              >
                {isSavingGoldRates ? "Saving rates…" : "Save shop rates"}
              </button>
            </form>
          )}
        </section>
        )}

        {activeSection === "add-product" && (
          <>
            {notice && <p className="admin-alert success" role="status">{notice}</p>}
            {formError && <p className="admin-alert error" role="alert">{formError}</p>}
        <section className="admin-card" id="add-product">
          <div className="admin-section-heading">
            <div>
              <p className="admin-eyebrow">NEW ARRIVAL</p>
              <h2>Add a jewellery product</h2>
            </div>
          </div>
          <form
            ref={productFormRef}
            className="admin-product-form"
            onSubmit={handleAddProduct}
          >
            <label>
              Product name
              <input name="name" type="text" maxLength="120" required />
            </label>
            <div className="admin-form-row">
              <label>
                Jewellery for
                <select name="audience" defaultValue="" required>
                  <option value="" disabled>Select an audience</option>
                  <option value="men">Men’s Jewellery</option>
                  <option value="women">Women’s Jewellery</option>
                </select>
              </label>
              <label>
                Weight (grams)
                <input
                  name="weightGrams"
                  type="number"
                  min="0.001"
                  max="100000"
                  step="0.001"
                  required
                />
              </label>
              <label>
                Category
                <select name="category" defaultValue="" required>
                  <option value="" disabled>Select a category</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </label>
              <label>
                Metal
                <select name="metal" defaultValue="Gold" required>
                  {metals.map((metal) => (
                    <option key={metal} value={metal}>{metal}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Description
              <textarea name="description" rows="3" maxLength="2000" />
            </label>
            <label className="admin-image-field">
              Product image <span>Optional · JPG, PNG, or WebP · maximum 5 MB</span>
              <input
                name="image"
                type="file"
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              />
            </label>
            <label className="admin-featured-option">
              <input name="featured" type="checkbox" value="true" />
              Mark as featured
            </label>
            <button className="admin-primary-button admin-add-button" type="submit" disabled={isSavingProduct}>
              {isSavingProduct ? "Uploading product…" : "Add product"}
            </button>
          </form>
        </section>
          </>
        )}

        {activeSection === "products" && (
          <>
            {notice && <p className="admin-alert success" role="status">{notice}</p>}
            {formError && <p className="admin-alert error" role="alert">{formError}</p>}
            {productsError && <p className="admin-alert error" role="alert">{productsError}</p>}
        <section className="admin-card admin-existing-products" id="products">
          <div className="admin-section-heading">
            <div>
              <p className="admin-eyebrow">LIVE CATALOGUE</p>
              <h2>Existing products</h2>
            </div>
          </div>
          {isLoadingProducts ? (
            <div className="admin-empty-state" role="status">
              <span className="admin-spinner" aria-hidden="true" />
              <p>Loading products…</p>
            </div>
          ) : products.length === 0 ? (
            <p className="admin-empty-state">No Firebase products found yet.</p>
          ) : (
            <div className="admin-product-grid">
              {products.map((product) => (
                <article className="admin-product-card" key={product.id}>
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} />
                  ) : (
                    <div className="admin-product-image-placeholder">
                      No image uploaded
                    </div>
                  )}
                  <div className="admin-product-details">
                    <div className="admin-product-title">
                      <h3>{product.name}</h3>
                      {product.featured && <span>Featured</span>}
                    </div>
                    <p>{formatPrice(product.price)}</p>
                    <small>{formatProductDetails(product)}</small>
                    <button
                      className="admin-delete-button"
                      type="button"
                      disabled={deletingId === product.id}
                      onClick={() => handleDeleteProduct(product)}
                    >
                      {deletingId === product.id ? "Deleting…" : "Delete product"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
          </>
        )}

        {activeSection === "customer-accounts" && (
        <section className="admin-card" id="customer-accounts">
          <div className="admin-section-heading">
            <div>
              <p className="admin-eyebrow">CUSTOMER ACCOUNTS</p>
              <h2>Registered customers</h2>
              <p className="admin-description">
                Email, phone, registration date, and last sign-in from Firebase Authentication.
                Passwords are never displayed or stored here.
              </p>
            </div>
            <button
              className="admin-logout-button admin-customer-refresh"
              type="button"
              onClick={() =>
                loadCustomers(
                  customerPageTokens[customerPageIndex],
                  customerPageIndex
                )
              }
              disabled={isLoadingCustomers}
            >
              {isLoadingCustomers ? "Loading…" : "Refresh"}
            </button>
          </div>

          {customersError && (
            <p className="admin-alert error" role="alert">{customersError}</p>
          )}
          {isLoadingCustomers ? (
            <div className="admin-empty-state" role="status">
              <span className="admin-spinner" aria-hidden="true" />
              <p>Loading customer accounts…</p>
            </div>
          ) : customersError ? null : customers.length === 0 ? (
            <p className="admin-empty-state">
              No customer accounts have registered yet.
            </p>
          ) : (
            <>
              <div className="admin-user-table-wrap">
                <table className="admin-user-table">
                  <caption>Customer accounts</caption>
                  <thead>
                    <tr>
                      <th scope="col">Email</th>
                      <th scope="col">Phone</th>
                      <th scope="col">Registered</th>
                      <th scope="col">Last sign-in</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((customer) => (
                      <tr key={customer.uid}>
                        <td>{customer.email || "—"}</td>
                        <td>{customer.phoneNumber || "—"}</td>
                        <td>{formatAdminDate(customer.createdAt)}</td>
                        <td>{formatAdminDate(customer.lastSignInAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="admin-customer-pagination">
                <p>
                  Page {customerPageIndex + 1} · {customers.length} accounts
                </p>
                <div>
                  <button
                    className="admin-logout-button"
                    type="button"
                    onClick={handlePreviousCustomerPage}
                    disabled={customerPageIndex === 0 || isLoadingCustomers}
                  >
                    Previous
                  </button>
                  <button
                    className="admin-logout-button"
                    type="button"
                    onClick={handleNextCustomerPage}
                    disabled={!customersNextPageToken || isLoadingCustomers}
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
        )}
      </div>
    </div>
  );
}

function Brand() {
  return (
    <Link className="admin-brand" to="/">
      <span className="admin-brand-mark" aria-hidden="true">P</span>
      <span>
        <strong>Porwal Jewellers</strong>
        <small>ADMINISTRATION</small>
      </span>
    </Link>
  );
}

export default Admin;
