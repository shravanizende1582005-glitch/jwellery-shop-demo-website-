const crypto = require("node:crypto");
const path = require("node:path");
const fs = require("node:fs");
const { Readable } = require("node:stream");
const express = require("express");
const session = require("express-session");
const cors = require("cors");
const helmet = require("helmet");
const multer = require("multer");
const { rateLimit } = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const { FirebaseSessionStore } = require("./sessionStore");
const {
  GOLD_RATE_FIELDS,
  validateGoldRatesInput,
  validateProductInput,
} = require("./validation");

const SESSION_COOKIE_NAME = "porwal_admin_session";
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const CLOUDINARY_PRODUCT_FOLDER = "porwal-jewellers/products";
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
});

function uploadProductImage(cloudinary, file, productId) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "image",
        folder: CLOUDINARY_PRODUCT_FOLDER,
        public_id: productId,
        overwrite: false,
        unique_filename: false,
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        if (!result || !result.public_id || !result.secure_url) {
          reject(new Error("Cloudinary returned an incomplete upload result."));
          return;
        }
        resolve(result);
      }
    );
    const source = Readable.from([file.buffer]);
    source.on("error", reject);
    uploadStream.on("error", reject);
    source.pipe(uploadStream);
  });
}

function ownedCloudinaryPublicId(product, productId) {
  const allowedIds = [productId, `${CLOUDINARY_PRODUCT_FOLDER}/${productId}`];
  if (
    product.imageProvider !== "cloudinary" ||
    product.imageFolder !== CLOUDINARY_PRODUCT_FOLDER ||
    !allowedIds.includes(product.imagePublicId)
  ) {
    return null;
  }
  return product.imagePublicId;
}

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(String(left));
  const rightBuffer = Buffer.from(String(right));
  if (leftBuffer.length !== rightBuffer.length) {
    crypto.timingSafeEqual(leftBuffer, Buffer.alloc(leftBuffer.length));
    return false;
  }
  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

function formatGoldRates(value) {
  const rates = {};
  for (const field of GOLD_RATE_FIELDS) {
    const rate = value?.[field];
    rates[field] =
      typeof rate === "number" && Number.isFinite(rate) && rate > 0
        ? rate
        : null;
  }
  return {
    rates,
    updatedAt: typeof value?.updatedAt === "string" ? value.updatedAt : null,
  };
}

function createApp({
  database,
  firebaseAuth,
  cloudinary,
  adminEmail,
  passwordHash,
  sessionStore = new FirebaseSessionStore(database),
  frontendOrigin = "http://localhost:5000",
  secureCookies = process.env.NODE_ENV === "production",
  serveFrontend = true,
}) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", secureCookies ? 1 : "loopback");
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(
    cors({
      origin: frontendOrigin,
      credentials: true,
      methods: ["GET", "POST", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "X-CSRF-Token"],
    })
  );
  app.use(express.json({ limit: "32kb" }));
  app.use(
    session({
      name: SESSION_COOKIE_NAME,
      secret: process.env.SESSION_SECRET,
      store: sessionStore,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: secureCookies,
        sameSite: "lax",
        maxAge: SESSION_DURATION_MS,
        path: "/",
      },
    })
  );

  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many sign-in attempts. Try again in 15 minutes." },
  });
  const publicProductsLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 120,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "The product catalogue is being requested too often. Try again shortly." },
  });

  const requireCsrf = (request, response, next) => {
    const expected = request.session.csrfToken;
    const received = request.get("X-CSRF-Token");
    if (!expected || !received || !safeEqual(expected, received)) {
      response.status(403).json({ error: "Your session expired. Refresh and try again." });
      return;
    }
    next();
  };

  const requireAdmin = (request, response, next) => {
    if (request.session.admin !== true) {
      response.status(401).json({ error: "Sign in to continue." });
      return;
    }
    next();
  };

  const saveSession = (request, response, value) => {
    request.session.save((error) => {
      if (error) {
        console.error("Unable to save the admin session.", error);
        response.status(500).json({ error: "Unable to save your session. Try again." });
        return;
      }
      response.json(value);
    });
  };

  app.get("/api/health", (request, response) => {
    response.json({ status: "ok" });
  });

  app.get("/api/products", publicProductsLimiter, async (request, response) => {
    try {
      const snapshot = await database.ref("products").once("value");
      const value = snapshot.val() || {};
      const products = Object.entries(value)
        .filter(([, product]) => product && typeof product === "object" && product.published === true)
        .map(([id, product]) => ({
          id,
          name: product.name,
          price: product.price ?? null,
          category: product.category,
          metal: product.metal,
          audience: product.audience,
          weightGrams: product.weightGrams,
          description: product.description || "",
          featured: product.featured === true,
          imageUrl: product.imageUrl || null,
          published: true,
        }));
      response.set("Cache-Control", "no-store");
      response.json({ products });
    } catch (error) {
      console.error("Unable to read public Firebase products.", error);
      response.status(503).json({ error: "Published products are temporarily unavailable." });
    }
  });

  app.get("/api/gold-rates", publicProductsLimiter, async (request, response) => {
    try {
      const snapshot = await database.ref("settings/goldRates").once("value");
      response.set("Cache-Control", "no-store");
      response.json(formatGoldRates(snapshot.val() || {}));
    } catch (error) {
      console.error("Unable to read shop gold rates.", error);
      response.status(503).json({ error: "Shop rates are temporarily unavailable." });
    }
  });

  app.get("/api/auth/session", (request, response) => {
    if (!request.session.csrfToken) {
      request.session.csrfToken = crypto.randomBytes(32).toString("hex");
    }
    saveSession(request, response, {
      authenticated: request.session.admin === true,
      csrfToken: request.session.csrfToken,
    });
  });

  app.post("/api/auth/login", loginLimiter, requireCsrf, async (request, response) => {
    const email = String(request.body.email || "").trim().toLowerCase();
    const password = String(request.body.password || "");
    if (!email || email.length > 254 || !password || password.length > 256) {
      response.status(401).json({ error: "The email or password is incorrect." });
      return;
    }

    try {
      const passwordMatches = await bcrypt.compare(password, passwordHash);
      const emailMatches = safeEqual(email, adminEmail.toLowerCase());
      if (!passwordMatches || !emailMatches) {
        response.status(401).json({ error: "The email or password is incorrect." });
        return;
      }

      request.session.regenerate((error) => {
        if (error) {
          console.error("Unable to rotate the admin session.", error);
          response.status(500).json({ error: "Unable to sign in. Try again." });
          return;
        }
        request.session.admin = true;
        request.session.csrfToken = crypto.randomBytes(32).toString("hex");
        saveSession(request, response, {
          authenticated: true,
          csrfToken: request.session.csrfToken,
        });
      });
    } catch (error) {
      console.error("Unable to verify admin credentials.", error);
      response.status(500).json({ error: "Unable to sign in. Try again." });
    }
  });

  app.post("/api/auth/logout", requireCsrf, requireAdmin, (request, response) => {
    request.session.destroy((error) => {
      if (error) {
        console.error("Unable to invalidate the admin session.", error);
        response.status(500).json({ error: "Unable to sign out. Try again." });
        return;
      }
      response.clearCookie(SESSION_COOKIE_NAME, {
        httpOnly: true,
        secure: secureCookies,
        sameSite: "lax",
        path: "/",
      });
      response.status(204).end();
    });
  });

  app.get("/api/admin/products", requireAdmin, async (request, response) => {
    try {
      const snapshot = await database.ref("products").once("value");
      const value = snapshot.val() || {};
      const products = Object.entries(value)
        .filter(([, product]) => product && typeof product === "object")
        .map(([id, product]) => ({ id, ...product }));
      response.json({ products });
    } catch (error) {
      console.error("Unable to read Firebase products.", error);
      response.status(500).json({ error: "Products could not be loaded." });
    }
  });

  app.get("/api/admin/users", requireAdmin, async (request, response) => {
    const pageToken = request.query.pageToken;
    if (
      pageToken !== undefined &&
      (typeof pageToken !== "string" || pageToken.length > 4096)
    ) {
      response.status(400).json({ error: "The customer page token is invalid." });
      return;
    }

    try {
      const page = await firebaseAuth.listUsers(100, pageToken);
      response.set("Cache-Control", "no-store");
      response.json({
        users: page.users.map((user) => ({
          uid: user.uid,
          email: user.email || null,
          phoneNumber: user.phoneNumber || null,
          createdAt: user.metadata.creationTime || null,
          lastSignInAt: user.metadata.lastSignInTime || null,
        })),
        nextPageToken: page.pageToken || null,
      });
    } catch (error) {
      console.error("Unable to load Firebase customer accounts.", error);
      response.status(503).json({ error: "Customer accounts could not be loaded." });
    }
  });

  app.get("/api/admin/gold-rates", requireAdmin, async (request, response) => {
    try {
      const snapshot = await database.ref("settings/goldRates").once("value");
      response.json(formatGoldRates(snapshot.val() || {}));
    } catch (error) {
      console.error("Unable to load admin gold rates.", error);
      response.status(500).json({ error: "Shop rates could not be loaded." });
    }
  });

  app.post("/api/admin/gold-rates", requireAdmin, requireCsrf, async (request, response) => {
    const validation = validateGoldRatesInput(request.body);
    if (validation.error) {
      response.status(400).json({ error: validation.error });
      return;
    }

    const rateRecord = {
      ...validation.value,
      updatedAt: new Date().toISOString(),
    };
    try {
      await database.ref("settings/goldRates").set(rateRecord);
      response.json(formatGoldRates(rateRecord));
    } catch (error) {
      console.error("Unable to save admin gold rates.", error);
      response.status(500).json({ error: "Shop rates could not be saved." });
    }
  });

  app.post(
    "/api/admin/products",
    requireAdmin,
    requireCsrf,
    upload.single("image"),
    async (request, response) => {
      const validation = validateProductInput(request.body, request.file);
      if (validation.error) {
        response.status(400).json({ error: validation.error });
        return;
      }

      const id = crypto.randomUUID();
      let uploadedImage = null;
      let saveStage = request.file ? "cloudinary" : "database";

      try {
        if (request.file) {
          uploadedImage = await uploadProductImage(cloudinary, request.file, id);
        }
        const product = {
          name: validation.value.name,
          price: validation.value.price,
          category: validation.value.category,
          metal: validation.value.metal,
          audience: validation.value.audience,
          weightGrams: validation.value.weightGrams,
          description: validation.value.description,
          featured: validation.value.featured,
          imageUrl: uploadedImage ? uploadedImage.secure_url : null,
          ...(uploadedImage
            ? {
                imageProvider: "cloudinary",
                imageFolder: CLOUDINARY_PRODUCT_FOLDER,
                imagePublicId: uploadedImage.public_id,
              }
            : {}),
          published: true,
          createdAt: new Date().toISOString(),
        };
        saveStage = "database";
        await database.ref(`products/${id}`).set(product);
        response.status(201).json({ product: { id, ...product } });
      } catch (error) {
        const errorCode = error.http_code || error.code || "unknown";
        console.error("Unable to create the Firebase product.", {
          stage: saveStage,
          code: errorCode,
        });
        let cleanupFailed = false;
        if (
          saveStage === "database" &&
          uploadedImage &&
          [id, `${CLOUDINARY_PRODUCT_FOLDER}/${id}`].includes(uploadedImage.public_id)
        ) {
          try {
            const result = await cloudinary.uploader.destroy(uploadedImage.public_id, {
              resource_type: "image",
              invalidate: true,
            });
            cleanupFailed = !result || !["ok", "not found"].includes(result.result);
          } catch (cleanupError) {
            cleanupFailed = true;
            console.error("Unable to clean up a failed product image upload.", {
              code: cleanupError.http_code || cleanupError.code || "unknown",
            });
          }
        }
        if (saveStage === "cloudinary") {
          const cloudinaryStatus = Number(errorCode);
          const message =
            cloudinaryStatus === 401 || cloudinaryStatus === 403
              ? "Cloudinary authentication failed. Check the server Cloudinary configuration."
              : cloudinaryStatus === 429
                ? "Cloudinary is rate-limiting uploads. Wait a moment and try again."
                : cloudinaryStatus >= 500
                  ? "Cloudinary is temporarily unavailable. Try again shortly."
                  : "Cloudinary could not upload this image. Check the Cloudinary configuration and retry.";
          response.status(cloudinaryStatus === 401 || cloudinaryStatus === 403 ? 503 : 502).json({
            error: cleanupFailed
              ? `${message} The uploaded image could not be cleaned up automatically.`
              : message,
          });
          return;
        }
        if (
          saveStage === "database" &&
          ["PERMISSION_DENIED", "permission-denied"].includes(errorCode)
        ) {
          response.status(503).json({
            error: "Firebase Realtime Database rejected the product write. Check the Admin SDK database access, then retry.",
          });
          return;
        }
        response.status(500).json({
          error: "Firebase Realtime Database could not save the product. Check the Admin SDK database access, then retry.",
        });
      }
    }
  );

  app.delete("/api/admin/products/:id", requireAdmin, requireCsrf, async (request, response) => {
    const productId = request.params.id;
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(productId)) {
      response.status(400).json({ error: "Invalid product identifier." });
      return;
    }

    try {
      const productRef = database.ref(`products/${productId}`);
      const snapshot = await productRef.once("value");
      const product = snapshot.val();
      if (!product) {
        response.status(404).json({ error: "That product no longer exists." });
        return;
      }

      await productRef.remove();
      let imageCleanupWarning = false;
      const publicId = ownedCloudinaryPublicId(product, productId);
      if (publicId) {
        try {
          const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: "image",
            invalidate: true,
          });
          imageCleanupWarning = !result || !["ok", "not found"].includes(result.result);
        } catch (error) {
          imageCleanupWarning = true;
          console.error("Product was deleted, but its Cloudinary image could not be removed.", {
            code: error.http_code || error.code || "unknown",
          });
        }
      }
      response.json({ deleted: true, imageCleanupWarning });
    } catch (error) {
      console.error("Unable to delete the Firebase product.", error);
      response.status(500).json({ error: "The product could not be deleted. Try again." });
    }
  });

  app.use("/api", (request, response) => {
    response.status(404).json({ error: "API route not found." });
  });

  app.use((error, request, response, next) => {
    if (error instanceof multer.MulterError) {
      const tooLarge = error.code === "LIMIT_FILE_SIZE";
      response.status(tooLarge ? 413 : 400).json({
        error: tooLarge
          ? "Image files must be 5 MB or smaller."
          : "Upload one JPG, PNG, or WebP image.",
      });
      return;
    }
    console.error("Unexpected admin API error.", error);
    response.status(500).json({ error: "The request could not be completed." });
  });

  const buildDirectory = path.join(__dirname, "..", "build");
  if (serveFrontend && fs.existsSync(buildDirectory)) {
    app.use(express.static(buildDirectory));
    app.get(/^(?!\/api\/).*/, (request, response) => {
      response.sendFile(path.join(buildDirectory, "index.html"));
    });
  }

  return app;
}

module.exports = { createApp };
