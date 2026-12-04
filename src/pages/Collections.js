
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import BuyNowForm from "../components/BuyNowForm";
import { buildBuyNowUrl } from "../utils/whatsapp";
import { useUserAuth } from "../components/UserAuth";
import "./Collections.css";

const metalOptions = [
  { id: "gold", name: "Gold", subtitle: "Timeless gold designs" },
  { id: "diamond", name: "Diamond", subtitle: "Brilliance and elegance" },
  { id: "silver", name: "Silver", subtitle: "Traditional and modern silver jewellery" },
];

const categoryOptions = {
  gold: {
    men: ["Bracelet", "Ring", "Chain", "Earbali", "Kada"],
    women: [
      "Mangalsutra",
      "Chain",
      "Earrings",
      "Bangles",
      "Nosepin",
      "Necklace",
      "Ring",
    ],
  },
  diamond: {
    men: ["Ring", "Bracelet"],
    women: [
      "Ring",
      "Necklace",
      "Mangalsutra",
    ],
  },
  silver: {
    men: ["Bracelet", "Ring", "Chain", "Kada"],
    women: [
      "Chain",
      "Earrings",
      "Bracelet",
      "Painjain",
      "Jodvi",
      "Ring",
    ],
  },
};

function getLinkedCollectionSelection() {
  const searchParams = new URLSearchParams(window.location.search);
  const metal = searchParams.get("metal");
  const audience = searchParams.get("audience");
  const category = searchParams.get("category");
  const categories = categoryOptions[metal]?.[audience];

  if (!categories || !categories.includes(category)) {
    return { metal: null, audience: null, category: null, productId: null };
  }
  return {
    metal,
    audience,
    category,
    productId: searchParams.get("productId"),
  };
}

function buildCollectionProductUrl(product, metal, audience, category) {
  const url = new URL("/collections", window.location.origin);
  url.searchParams.set("metal", metal);
  url.searchParams.set("audience", audience);
  url.searchParams.set("category", category);
  url.searchParams.set("productId", product.id);
  url.hash = `product-${product.id}`;
  return url.href;
}

// Sample jewellery photographs.
// Replace these URLs with your shop's actual product photos when available.
const jewelleryImages = [
  "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1611085583191-a3b181a88401?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1619119069152-a2b331eb392a?auto=format&fit=crop&w=900&q=85",
];

const metalImages = {
  gold: jewelleryImages[0],
  diamond: jewelleryImages[2],
  silver: `${process.env.PUBLIC_URL}/images/silverwomenbraclet1.jpg`,
};

const mensGoldBraceletImages = [
  `${process.env.PUBLIC_URL}/images/mens%20braclet.jpg`,
  `${process.env.PUBLIC_URL}/images/braclet2.jpg`,
  `${process.env.PUBLIC_URL}/images/braclet3.jpg`,
];

const mensGoldRingImages = [
  `${process.env.PUBLIC_URL}/images/ringmen1.jpg`,
  `${process.env.PUBLIC_URL}/images/ringmen2.jpg`,
  `${process.env.PUBLIC_URL}/images/ringmen3.jpg`,
];

const mensGoldEarbaliImages = [
  `${process.env.PUBLIC_URL}/images/balimen1.jpg`,
  `${process.env.PUBLIC_URL}/images/balimen2.jpg`,
  `${process.env.PUBLIC_URL}/images/balimen3.jpg`,
];

const mensGoldchainImages = [
  `${process.env.PUBLIC_URL}/images/chainmen1.jpg`,
  `${process.env.PUBLIC_URL}/images/chainmen2.jpg`,
  `${process.env.PUBLIC_URL}/images/chainmen3.jpg`,
  `${process.env.PUBLIC_URL}/images/goldchainmen4.jpeg`,
  `${process.env.PUBLIC_URL}/images/goldchainmen5.jpeg`,
];
const mensGoldkadaImages = [
  `${process.env.PUBLIC_URL}/images/menkada1.jpeg`,
  `${process.env.PUBLIC_URL}/images/menkada2.jpeg`,
  `${process.env.PUBLIC_URL}/images/menkada3.jpeg`,
  `${process.env.PUBLIC_URL}/images/menkada4.jpeg`,
  `${process.env.PUBLIC_URL}/images/menkada5.jpeg`,
  `${process.env.PUBLIC_URL}/images/menkada6.jpeg`,
  `${process.env.PUBLIC_URL}/images/menkada7.jpeg`,
  `${process.env.PUBLIC_URL}/images/menkada8.jpeg`,
  `${process.env.PUBLIC_URL}/images/menkada9.jpeg`,
  `${process.env.PUBLIC_URL}/images/menkada10.jpeg`,
  `${process.env.PUBLIC_URL}/images/menkada11.jpeg`,
];

const mensDiamondringImages = [
  `${process.env.PUBLIC_URL}/images/ringdiamondmen1.jpg`,
  `${process.env.PUBLIC_URL}/images/ringdiamondmen2.jpg`,
  `${process.env.PUBLIC_URL}/images/ringdiamondmen3.jpg`,
];

const mensDiamondbracletImages = [
  `${process.env.PUBLIC_URL}/images/diamondbracletmen1.jpg`,
  `${process.env.PUBLIC_URL}/images/diamondbracletmen2.jpg`,
  `${process.env.PUBLIC_URL}/images/diamondbracletmen3.jpg`,
];
const mensSilverbracletImages = [
  `${process.env.PUBLIC_URL}/images/silverbracletmen1.jpg`,
  `${process.env.PUBLIC_URL}/images/silverbracletmen2.jpg`,
  `${process.env.PUBLIC_URL}/images/silverbracletmen3.jpg`,
];
const mensSilverringImages = [
  `${process.env.PUBLIC_URL}/images/silverringmen1.jpg`,
  `${process.env.PUBLIC_URL}/images/silverringmen2.jpg`,
  `${process.env.PUBLIC_URL}/images/silverringmen3.jpg`,
];
const mensSilverchainImages = [
  `${process.env.PUBLIC_URL}/images/silverchainmen1.jpg`,
  `${process.env.PUBLIC_URL}/images/silverchainmen2.jpg`,
  `${process.env.PUBLIC_URL}/images/silverchainmen3.jpg`,
];
const mensSilverkadaImages = [
  `${process.env.PUBLIC_URL}/images/silverkadamen1.jpg`,
  `${process.env.PUBLIC_URL}/images/silverkadamen2.jpg`,
  `${process.env.PUBLIC_URL}/images/silverkadamen3.jpg`,
];

const womensGoldCategoryImages = {
  Mangalsutra: [
    `${process.env.PUBLIC_URL}/images/manglsutrgold1.jpg`,
    `${process.env.PUBLIC_URL}/images/manglsutrgold2.jpg`,
    `${process.env.PUBLIC_URL}/images/magalsutrgold3.jpg`,
    `${process.env.PUBLIC_URL}/images/goldmangalsutr4.jpeg`,
    `${process.env.PUBLIC_URL}/images/goldmangalsutr5.jpeg`,
    `${process.env.PUBLIC_URL}/images/goldmangalsutr6.jpeg`,
    `${process.env.PUBLIC_URL}/images/diamondmanglsutr1.jpeg`,
  ],
  Earrings: [
    `${process.env.PUBLIC_URL}/images/goldearingwomen1.jpg`,
    `${process.env.PUBLIC_URL}/images/goldearingwomen2.jpg`,
    `${process.env.PUBLIC_URL}/images/goldearingwomen3.jpg`,
  ],
  Bangles: [
    `${process.env.PUBLIC_URL}/images/goldbangels1.jpg`,
    `${process.env.PUBLIC_URL}/images/goldbangels2.jpg`,
    `${process.env.PUBLIC_URL}/images/goldbangels3.jpg`,
    `${process.env.PUBLIC_URL}/images/womengoldbangle1.jpeg`,
    `${process.env.PUBLIC_URL}/images/womengoldbangle2.jpeg`,
    `${process.env.PUBLIC_URL}/images/womengoldbangle3.jpeg`,
    `${process.env.PUBLIC_URL}/images/womengoldbangle4.jpeg`,
  ],
  Nosepin: [
    `${process.env.PUBLIC_URL}/images/goldnosepin1.jpg`,
    `${process.env.PUBLIC_URL}/images/goldnosepin2.jpg`,
    `${process.env.PUBLIC_URL}/images/goldnosepin3.jpg`,
  ],
  Chain: [
    `${process.env.PUBLIC_URL}/images/goldchainwomen1.jpg`,
    `${process.env.PUBLIC_URL}/images/goldchainwomen2.jpg`,
    `${process.env.PUBLIC_URL}/images/goldchainwomen3.jpg`,
  ],
  Necklace: [
    `${process.env.PUBLIC_URL}/images/womengoldnecklace1.jpeg`,
    `${process.env.PUBLIC_URL}/images/womengoldnecklace2.jpeg`,
    `${process.env.PUBLIC_URL}/images/womengoldnecklace3.jpeg`,
    `${process.env.PUBLIC_URL}/images/womengoldnecklace4.jpeg`,
    `${process.env.PUBLIC_URL}/images/womengoldnecklace5.jpeg`,
    `${process.env.PUBLIC_URL}/images/womengoldnecklace6.jpeg`,
    `${process.env.PUBLIC_URL}/images/womengoldnecklace7.jpeg`,
    `${process.env.PUBLIC_URL}/images/womengoldnecklace8.jpeg`,
    `${process.env.PUBLIC_URL}/images/womengoldnecklace9.jpeg`,
    `${process.env.PUBLIC_URL}/images/womengoldnecklace10.jpeg`,
  ],
  Ring: [
    `${process.env.PUBLIC_URL}/images/goldringwomen1.jpg`,
    `${process.env.PUBLIC_URL}/images/goldringwomen2.jpg`,
    `${process.env.PUBLIC_URL}/images/goldringwomen3.jpg`,
  ],
};

const womensDiamondCategoryImages = {
  Ring: [
    `${process.env.PUBLIC_URL}/images/diamondringwomen1.jpg`,
    `${process.env.PUBLIC_URL}/images/diamondringwomen2.jpg`,
    `${process.env.PUBLIC_URL}/images/diamondringwomen3.jpg`,
    `${process.env.PUBLIC_URL}/images/diamondring1.jpeg`,
    `${process.env.PUBLIC_URL}/images/diamondring2.jpeg`,
  ],
  Necklace: [
    `${process.env.PUBLIC_URL}/images/diamondnecklace.jpeg`,
  ],
  Mangalsutra: [
    `${process.env.PUBLIC_URL}/images/diamondmanglsutr1.jpeg`,
  ],
};

const womensSilverCategoryImages = {
  Chain: [
    `${process.env.PUBLIC_URL}/images/silverchainwomen1.jpg`,
    `${process.env.PUBLIC_URL}/images/silverchainwomen2.jpg`,
    `${process.env.PUBLIC_URL}/images/silverchainwomen3.jpg`,
  ],
  Bracelet: [
    `${process.env.PUBLIC_URL}/images/silverwomenbraclet1.jpg`,
    `${process.env.PUBLIC_URL}/images/silverwomenbraclet2.jpg`,
    `${process.env.PUBLIC_URL}/images/silverwomenbraclet3.jpg`,
  ],
  Ring: [
    `${process.env.PUBLIC_URL}/images/silverringwomen1.jpg`,
    `${process.env.PUBLIC_URL}/images/silverringwomen2.jpg`,
    `${process.env.PUBLIC_URL}/images/silverwomenring3.jpg`,
  ],
  Earrings: [
    `${process.env.PUBLIC_URL}/images/silverwomenearing.jpg`,
    `${process.env.PUBLIC_URL}/images/silverwomenearing2.jpg`,
    `${process.env.PUBLIC_URL}/images/silverwomenearing3.jpg`,
  ],
  Jodvi: [
    `${process.env.PUBLIC_URL}/images/silverjodvi1.jpg`,
    `${process.env.PUBLIC_URL}/images/silverjodvi2.jpg`,
    `${process.env.PUBLIC_URL}/images/silverjodvi3.jpg`,
  ],
  Painjain: [
    `${process.env.PUBLIC_URL}/images/silverpainjan1.jpg`,
    `${process.env.PUBLIC_URL}/images/silverpainjan2.jpg`,
    `${process.env.PUBLIC_URL}/images/silverpainjan3.jpg`,
  ],
};



function Collections() {
  const navigate = useNavigate();
  const { user, openAuth } = useUserAuth();
  const audienceSectionRef = useRef(null);
  const [linkedSelection] = useState(getLinkedCollectionSelection);
  const [selectedMetal, setSelectedMetal] = useState(linkedSelection.metal);
  const [selectedAudience, setSelectedAudience] = useState(linkedSelection.audience);
  const [selectedCategory, setSelectedCategory] = useState(linkedSelection.category);
  const [metalSelectionVersion, setMetalSelectionVersion] = useState(0);
  const [publishedProducts, setPublishedProducts] = useState([]);
  const [productsError, setProductsError] = useState("");
  const [buyNowProduct, setBuyNowProduct] = useState(null);
  const productLinkScrollDone = useRef(false);
  const closeBuyNowForm = useCallback(() => setBuyNowProduct(null), []);

  useEffect(() => {
    let active = true;
    let requestInProgress = false;
    const loadProducts = async () => {
      if (requestInProgress) return;
      requestInProgress = true;
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload.error || "Published products could not be loaded.");
        }
        if (!Array.isArray(payload.products)) {
          throw new Error("The published product response is invalid.");
        }
        if (active) {
          setPublishedProducts(payload.products);
          setProductsError("");
        }
      } catch (error) {
        console.error("Unable to read published products.", error);
        if (active) setProductsError("New products are temporarily unavailable.");
      } finally {
        requestInProgress = false;
      }
    };
    loadProducts();
    const refreshTimer = window.setInterval(loadProducts, 10000);
    return () => {
      active = false;
      window.clearInterval(refreshTimer);
    };
  }, []);

  useEffect(() => {
    if (selectedMetal) {
      audienceSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [metalSelectionVersion, selectedMetal]);

  const handleMetalSelect = (metal) => {
    setSelectedMetal(metal);
    setSelectedAudience(null);
    setSelectedCategory(null);
    setMetalSelectionVersion((version) => version + 1);
  };

  const handleAudienceSelect = (audience) => {
    setSelectedAudience(audience);
    setSelectedCategory(null);
  };

  const currentCategories =
    selectedMetal && selectedAudience
      ? categoryOptions[selectedMetal][selectedAudience]
      : [];

  // Display three sample designs for the selected category.
  const categoryIndex = Math.max(
    currentCategories.indexOf(selectedCategory),
    0
  );

  const imageStart = (categoryIndex * 3) % jewelleryImages.length;
  const womensGoldImages =
    selectedMetal === "gold" && selectedAudience === "women"
      ? womensGoldCategoryImages[selectedCategory]
      : null;
  const womensDiamondImages =
    selectedMetal === "diamond" && selectedAudience === "women"
      ? womensDiamondCategoryImages[selectedCategory]
      : null;
  const womensSilverImages =
    selectedMetal === "silver" && selectedAudience === "women"
      ? womensSilverCategoryImages[selectedCategory]
      : null;

  const isMensGoldBracelet =
    selectedMetal === "gold" &&
    selectedAudience === "men" &&
    selectedCategory === "Bracelet";
  const isMensGoldRing =
    selectedMetal === "gold" &&
    selectedAudience === "men" &&
    selectedCategory === "Ring";
  const isMensGoldEarbali =
    selectedMetal === "gold" &&
    selectedAudience === "men" &&
    selectedCategory === "Earbali";
  const isMensGoldChain = 
    selectedMetal === "gold" &&
    selectedAudience === "men" &&
    selectedCategory === "Chain";
  const isMensGoldKada = 
    selectedMetal === "gold" &&
    selectedAudience === "men" &&
    selectedCategory === "Kada";
  const isMensDiamondRing =
    selectedMetal === "diamond" &&
    selectedAudience === "men" &&
    selectedCategory === "Ring";
    const isMensDiamondbraclet =
    selectedMetal === "diamond" &&
    selectedAudience === "men" &&
      selectedCategory === "Bracelet";
      const isMensSilverbraclet =
    selectedMetal === "silver" &&
    selectedAudience === "men" &&
      selectedCategory === "Bracelet";
      const isMensSilverring =
    selectedMetal === "silver" &&
    selectedAudience === "men" &&
      selectedCategory === "Ring";
      const isMensSilverchain =
    selectedMetal === "silver" &&
    selectedAudience === "men" &&
      selectedCategory === "Chain";
      const isMensSilverkada =
    selectedMetal === "silver" &&
    selectedAudience === "men" &&
      selectedCategory === "Kada";
    


  const categoryImageSet = womensGoldImages
    || womensDiamondImages
    || womensSilverImages
    || (isMensGoldBracelet ? mensGoldBraceletImages : null)
    || (isMensGoldRing ? mensGoldRingImages : null)
    || (isMensGoldEarbali ? mensGoldEarbaliImages : null)
    || (isMensGoldChain ? mensGoldchainImages : null)
    || (isMensGoldKada ? mensGoldkadaImages : null)
    || (isMensDiamondRing ? mensDiamondringImages : null)
    || (isMensDiamondbraclet ? mensDiamondbracletImages : null)
    || (isMensSilverbraclet ? mensSilverbracletImages : null)
    || (isMensSilverring ? mensSilverringImages : null)
    || (isMensSilverchain ? mensSilverchainImages : null)
    || (isMensSilverkada ? mensSilverkadaImages : null);

  const sampleDesigns = selectedCategory
    ? (categoryImageSet || [0, 1, 2]).map((image, number) => ({
        id: `${selectedMetal}-${selectedAudience}-${selectedCategory}-${number}`,
        name: `${selectedCategory} Design ${String(number + 1).padStart(2, "0")}`,
        image: typeof image === "string"
          ? image
          : jewelleryImages[(imageStart + number) % jewelleryImages.length],
      }))
    : [];

  const categoryKey = (category) =>
    String(category || "").trim().toLowerCase().replace(/s$/, "");
  const liveDesigns = selectedCategory
    ? publishedProducts
        .filter(
          (product) =>
            product.published !== false &&
            !(
              selectedMetal === "diamond" &&
              selectedAudience === "women" &&
              selectedCategory === "Necklace" &&
              product.id === "f75f3850-d498-4fef-b05c-84274dd526e8"
            ) &&
            String(product.metal || "").toLowerCase() === selectedMetal &&
            (!product.audience ||
              String(product.audience).toLowerCase() === selectedAudience) &&
            categoryKey(product.category) === categoryKey(selectedCategory)
        )
        .map((product) => ({
          ...product,
          image: product.imageUrl,
          isFirebaseProduct: true,
        }))
    : [];
  const designs = [...liveDesigns, ...sampleDesigns];

  useEffect(() => {
    if (!selectedCategory || !linkedSelection.productId || productLinkScrollDone.current) {
      return;
    }
    const productCard = document.getElementById(
      `product-${linkedSelection.productId}`
    );
    if (productCard) {
      productCard.scrollIntoView({ behavior: "smooth", block: "center" });
      productLinkScrollDone.current = true;
    }
  }, [linkedSelection.productId, publishedProducts, selectedCategory]);

  const selectedMetalName =
    metalOptions.find((metal) => metal.id === selectedMetal)?.name || "";

  return (
    <main className="collections-page">
      <section
        className="collections-hero"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(49, 8, 18, .88), rgba(74, 15, 29, .68)), url("${metalImages[selectedMetal] || metalImages.gold}")`,
        }}
      >
        <div className="collections-hero-content">
          <span className="collections-eyebrow">
            RAMESH KUMAR PUKHARAJ PORWAL JEWELLERS
          </span>
          <h1>Discover Our Collections</h1>
          <p>
            Explore beautiful jewellery for every style, celebration,
            and special moment.
          </p>
          <a href="#jewellery-categories" className="collections-hero-btn">
            Explore Jewellery
          </a>
        </div>
      </section>

      <section className="collections-main" id="jewellery-categories">
        <div className="collections-heading">
          <span className="collections-small-title">EXPLORE OUR DESIGNS</span>
          <h2>Shop by Collection</h2>
          <p>First select a metal, then choose your jewellery style.</p>
        </div>

        <div className="metal-grid">
          {metalOptions.map((metal) => (
            <article
              key={metal.id}
              className={`metal-card ${
                selectedMetal === metal.id ? "active" : ""
              }`}
            >
              <div className="metal-image-wrap">
                <img
                  src={metalImages[metal.id]}
                  alt={`${metal.name} jewellery collection`}
                  onDoubleClick={() => handleMetalSelect(metal.id)}
                />
                <button
                  type="button"
                  className="metal-explore"
                  onClick={() => handleMetalSelect(metal.id)}
                  aria-pressed={selectedMetal === metal.id}
                >
                  Explore Collection ↗
                </button>
              </div>
              <div className="metal-card-content">
                <h3>{metal.name} Jewellery</h3>
                <p>{metal.subtitle}</p>
              </div>
            </article>
          ))}
        </div>

        {selectedMetal && (
          <section className="audience-section" ref={audienceSectionRef}>
            <div className="collections-heading audience-heading">
              <span className="collections-small-title">
                {selectedMetalName.toUpperCase()} COLLECTION
              </span>
              <h2>Choose Your Style</h2>
              <p>Choose who you are shopping for.</p>
            </div>

            <nav className="audience-navbar" aria-label="Jewellery audience">
              <button
                type="button"
                className={
                  selectedAudience === "men"
                    ? "audience-link active"
                    : "audience-link"
                }
                onClick={() => handleAudienceSelect("men")}
                aria-pressed={selectedAudience === "men"}
              >
                Men&apos;s Jewellery
              </button>

              <button
                type="button"
                className={
                  selectedAudience === "women"
                    ? "audience-link active"
                    : "audience-link"
                }
                onClick={() => handleAudienceSelect("women")}
                aria-pressed={selectedAudience === "women"}
              >
                Women&apos;s Jewellery
              </button>
            </nav>

            {selectedAudience && (
              <>
                <div className="mini-nav-heading">
                  <h3>
                    {selectedAudience === "men" ? "Men's" : "Women's"}{" "}
                    {selectedMetalName} Jewellery
                  </h3>
                  <p>Select a jewellery type to explore its designs.</p>
                </div>

                <nav
                  className="jewellery-mini-navbar"
                  aria-label="Jewellery categories"
                >
                  {currentCategories.map((category) => (
                    <button
                      type="button"
                      key={category}
                      className={
                        selectedCategory === category
                          ? "mini-nav-link active"
                          : "mini-nav-link"
                      }
                      onClick={() => setSelectedCategory(category)}
                      aria-pressed={selectedCategory === category}
                    >
                      {category}
                    </button>
                  ))}
                </nav>
              </>
            )}

            {selectedAudience && !selectedCategory && (
              <div className="choose-message">
                <p>
                  Select any option above to view{" "}
                  {selectedMetalName.toLowerCase()}{" "}
                  {selectedAudience === "men" ? "men's" : "women's"} jewellery.
                </p>
              </div>
            )}

            {selectedCategory && (
              <section className="product-section">
                <div className="product-heading">
                  <span className="collections-small-title">
                    {selectedMetalName.toUpperCase()} •{" "}
                    {selectedAudience.toUpperCase()}
                  </span>
                  <h3>{selectedCategory}</h3>
                  <p>Explore designs from this jewellery category.</p>
                </div>

                {productsError && <p className="collection-products-error" role="status">{productsError}</p>}

                <div className="jewellery-product-grid">
                  {designs.map((design, index) => (
                    <article
                      className="jewellery-product-card"
                      key={design.id}
                      id={`product-${design.id}`}
                    >
                      <div className="jewellery-product-image">
                        {design.image ? (
                          <img src={design.image} alt={design.name} />
                        ) : (
                          <span className="jewellery-product-no-image">
                            Image not uploaded
                          </span>
                        )}
                        <span className="product-number">
                          DESIGN {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <div className="jewellery-product-info">
                        <span className="product-type">
                          {selectedMetalName} Jewellery
                        </span>
                        <h4>{design.name}</h4>
                        <p>
                          {design.description ||
                            `${selectedCategory} from our ${selectedMetalName.toLowerCase()} collection.`}
                        </p>
                        {Number.isFinite(Number(design.weightGrams)) &&
                          Number(design.weightGrams) > 0 && (
                            <p className="product-weight">
                              Weight:{" "}
                              {Number(design.weightGrams).toLocaleString("en-IN", {
                                maximumFractionDigits: 3,
                              })}{" "}
                              g
                            </p>
                          )}
                        <p className="product-price">
                          {Number.isFinite(Number(design.price)) &&
                          Number(design.price) > 0
                            ? new Intl.NumberFormat("en-IN", {
                                style: "currency",
                                currency: "INR",
                                maximumFractionDigits: 2,
                              }).format(Number(design.price))
                            : "Price on request"}
                        </p>
                        <div className="product-actions">
                          <a
                            className="product-action-buy"
                            href={buildBuyNowUrl(
                              {
                                ...design,
                                category: selectedCategory,
                                metal: selectedMetalName,
                              },
                              buildCollectionProductUrl(
                                design,
                                selectedMetal,
                                selectedAudience,
                                selectedCategory
                              )
                            )}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(event) => {
                              event.preventDefault();
                              if (!user) {
                                openAuth();
                                return;
                              }
                              setBuyNowProduct({
                                product: {
                                  ...design,
                                  category: selectedCategory,
                                  metal: selectedMetalName,
                                  audience: selectedAudience,
                                },
                                productUrl: buildCollectionProductUrl(
                                  design,
                                  selectedMetal,
                                  selectedAudience,
                                  selectedCategory
                                ),
                              });
                            }}
                          >
                            Buy Now
                          </a>
                          <button
                            type="button"
                            className="product-action-enquire"
                            onClick={() => {
                              if (!user) {
                                openAuth();
                                return;
                              }
                              navigate("/enquire", {
                                state: {
                                  product: design.name,
                                  metal: selectedMetalName,
                                  category: selectedCategory,
                                  audience: selectedAudience,
                                  image: design.image,
                                },
                              });
                            }}
                          >
                            Enquire Now
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                <p className="collection-note">
                  Sample image previews are shown here. Replace them with
                  matching product photographs from your jewellery shop.
                </p>
              </section>
            )}
          </section>
        )}
        {buyNowProduct && (
          <BuyNowForm
            product={buyNowProduct.product}
            productUrl={buyNowProduct.productUrl}
            user={user}
            onClose={closeBuyNowForm}
          />
        )}
      </section>
    </main>
  );
}

export default Collections;
