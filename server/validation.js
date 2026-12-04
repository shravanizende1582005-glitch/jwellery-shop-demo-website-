const ACCEPTED_IMAGE_TYPES = {
  "image/jpeg": { extension: "jpg", signature: (buffer) => buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff },
  "image/png": { extension: "png", signature: (buffer) => buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) },
  "image/webp": { extension: "webp", signature: (buffer) => buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP" },
};

const PRODUCT_CATEGORIES = [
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
const PRODUCT_METALS = ["Gold", "Diamond", "Silver"];
const PRODUCT_AUDIENCES = ["men", "women"];
const GOLD_RATE_FIELDS = [
  "gold24kPerGram",
  "gold22kPerGram",
  "silverPerGram",
  "diamondPerGram",
];

function validateProductInput(body, image) {
  const name = String(body.name || "").trim();
  const category = String(body.category || "").trim();
  const metal = String(body.metal || "").trim();
  const audience = String(body.audience || "").trim();
  const weightGrams = Number(body.weightGrams);
  const description = String(body.description || "").trim();
  const rawPrice = String(body.price || "").trim();
  const price = rawPrice ? Number(rawPrice) : null;

  if (!name || name.length > 120) {
    return { error: "Enter a product name up to 120 characters." };
  }
  if (price !== null && (!Number.isFinite(price) || price <= 0 || price > 100000000)) {
    return { error: "Enter a valid product price greater than zero." };
  }
  if (!PRODUCT_CATEGORIES.includes(category)) {
    return { error: "Select a supported jewellery category." };
  }
  if (!PRODUCT_METALS.includes(metal)) {
    return { error: "Select Gold, Diamond, or Silver as the metal." };
  }
  if (!PRODUCT_AUDIENCES.includes(audience)) {
    return { error: "Select Men’s or Women’s jewellery." };
  }
  if (!Number.isFinite(weightGrams) || weightGrams <= 0 || weightGrams > 100000) {
    return { error: "Enter a valid jewellery weight greater than zero grams." };
  }
  if (description.length > 2000) {
    return { error: "Description must be 2000 characters or fewer." };
  }
  let imageType = null;
  if (image) {
    imageType = ACCEPTED_IMAGE_TYPES[image.mimetype];
    if (!imageType || !imageType.signature(image.buffer)) {
      return { error: "The uploaded file is not a valid JPG, PNG, or WebP image." };
    }
  }

  return {
    value: {
      name,
      price,
      category,
      metal,
      audience,
      weightGrams,
      description,
      featured: body.featured === "true",
      imageExtension: imageType ? imageType.extension : null,
      contentType: image ? image.mimetype : null,
    },
  };
}

function validateGoldRatesInput(body) {
  const input =
    body && typeof body === "object" && !Array.isArray(body) ? body : {};
  const rates = {};
  for (const field of GOLD_RATE_FIELDS) {
    const rawValue = input[field];
    const value = Number(rawValue);
    if (
      rawValue === undefined ||
      rawValue === null ||
      String(rawValue).trim() === "" ||
      !Number.isFinite(value) ||
      value <= 0 ||
      value > 10000000
    ) {
      return { error: "Enter a valid positive rate for every metal, in rupees per gram." };
    }
    rates[field] = value;
  }
  return { value: rates };
}

module.exports = {
  PRODUCT_CATEGORIES,
  PRODUCT_METALS,
  PRODUCT_AUDIENCES,
  GOLD_RATE_FIELDS,
  validateProductInput,
  validateGoldRatesInput,
};
