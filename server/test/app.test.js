const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const expressSession = require("express-session");
const { Writable } = require("node:stream");
const request = require("supertest");
const { test } = require("node:test");
const { createApp } = require("../app");

function createDatabase() {
  const data = {};
  const getAt = (path) =>
    path.split("/").filter(Boolean).reduce((value, key) => value?.[key], data);
  const setAt = (path, value) => {
    const keys = path.split("/").filter(Boolean);
    const leaf = keys.pop();
    let node = data;
    for (const key of keys) node = node[key] || (node[key] = {});
    if (leaf) node[leaf] = value;
    else Object.assign(data, value);
  };
  const removeAt = (path) => {
    const keys = path.split("/").filter(Boolean);
    const leaf = keys.pop();
    const parent = getAt(keys.join("/"));
    if (parent) delete parent[leaf];
  };
  const makeRef = (path) => ({
    child(name) {
      return makeRef(`${path}/${name}`);
    },
    once: async () => ({ val: () => getAt(path) || null }),
    set: async (value) => setAt(path, value),
    remove: async () => removeAt(path),
    update: async (value) => setAt(path, { ...(getAt(path) || {}), ...value }),
  });
  return { data, ref: makeRef };
}

function createCloudinary({ uploadError } = {}) {
  const files = new Map();
  const uploadOptions = [];
  const destroyCalls = [];
  return {
    files,
    uploadOptions,
    destroyCalls,
    uploader: {
      upload_stream(options, callback) {
        uploadOptions.push(options);
        const chunks = [];
        const stream = new Writable({
          write(chunk, encoding, done) {
            chunks.push(Buffer.from(chunk));
            done();
          },
        });
        stream.on("finish", () => {
          if (uploadError) {
            callback(uploadError);
            return;
          }
          files.set(`${options.folder}/${options.public_id}`, Buffer.concat(chunks));
          callback(null, {
            public_id: `${options.folder}/${options.public_id}`,
            secure_url: `https://res.cloudinary.com/test/image/upload/${options.folder}/${options.public_id}.png`,
          });
        });
        return stream;
      },
      async destroy(publicId) {
        destroyCalls.push(publicId);
        return { result: files.delete(publicId) ? "ok" : "not found" };
      },
    },
  };
}

async function createTestApp({
  cloudinary = createCloudinary(),
  firebaseAuth = { listUsers: async () => ({ users: [] }) },
} = {}) {
  process.env.SESSION_SECRET = "test-session-secret-with-at-least-32-characters";
  const database = createDatabase();
  const passwordHash = await bcrypt.hash("correct-horse-battery-staple", 4);
  const app = createApp({
    database,
    firebaseAuth,
    cloudinary,
    adminEmail: "admin@example.com",
    passwordHash,
    sessionStore: new expressSession.MemoryStore(),
    secureCookies: false,
  });
  return { app, database, cloudinary };
}

async function signIn(agent, password = "correct-horse-battery-staple") {
  const session = await agent.get("/api/auth/session").expect(200);
  const login = await agent
    .post("/api/auth/login")
    .set("X-CSRF-Token", session.body.csrfToken)
    .send({ email: "admin@example.com", password });
  return { csrfToken: login.body.csrfToken, login };
}

test("rejects unauthenticated admin API requests and incorrect credentials", async () => {
  const { app } = await createTestApp();
  const agent = request.agent(app);

  await agent.get("/api/admin/products").expect(401);
  const session = await agent.get("/api/auth/session").expect(200);
  const wrongLogin = await agent
    .post("/api/auth/login")
    .set("X-CSRF-Token", session.body.csrfToken)
    .send({ email: "admin@example.com", password: "wrong-password" })
    .expect(401);
  assert.equal(wrongLogin.body.error, "The email or password is incorrect.");
  assert.match(session.headers["set-cookie"][0], /HttpOnly/i);

  await agent
    .post("/api/admin/products")
    .set("X-CSRF-Token", session.body.csrfToken)
    .expect(401);
});

test("lists only account directory fields for authenticated admins with pagination", async () => {
  const calls = [];
  const firebaseAuth = {
    async listUsers(limit, pageToken) {
      calls.push({ limit, pageToken });
      return {
        users: [
          {
            uid: pageToken ? "customer-2" : "customer-1",
            email: "customer@example.com",
            phoneNumber: "+919876543210",
            passwordHash: "must-not-be-returned",
            metadata: {
              creationTime: "2026-11-01T10:00:00.000Z",
              lastSignInTime: "2026-12-01T10:30:00.000Z",
            },
          },
        ],
        pageToken: pageToken ? undefined : "next-page-token",
      };
    },
  };
  const { app } = await createTestApp({ firebaseAuth });
  const agent = request.agent(app);

  await agent.get("/api/admin/users").expect(401);
  const { login } = await signIn(agent);
  assert.equal(login.status, 200);

  const firstPage = await agent
    .get("/api/admin/users")
    .expect("Cache-Control", "no-store")
    .expect(200);
  assert.deepEqual(firstPage.body, {
    users: [
      {
        uid: "customer-1",
        email: "customer@example.com",
        phoneNumber: "+919876543210",
        createdAt: "2026-11-01T10:00:00.000Z",
        lastSignInAt: "2026-12-01T10:30:00.000Z",
      },
    ],
    nextPageToken: "next-page-token",
  });
  assert.equal(JSON.stringify(firstPage.body).includes("must-not-be-returned"), false);

  await agent
    .get("/api/admin/users")
    .query({ pageToken: "next-page-token" })
    .expect(200);
  assert.deepEqual(calls, [
    { limit: 100, pageToken: undefined },
    { limit: 100, pageToken: "next-page-token" },
  ]);
});

test("serves only published, customer-safe product fields without authentication", async () => {
  const { app, database } = await createTestApp();
  assert.equal(app.get("trust proxy"), "loopback");
  await database.ref("products/published-kada").set({
    name: "Men's Gold Kada",
    price: null,
    category: "Kada",
    metal: "Gold",
    audience: "men",
    weightGrams: 12.5,
    description: "Gold kada",
    featured: true,
    imageUrl: "https://images.example/kada.jpg",
    imageProvider: "cloudinary",
    imageFolder: "porwal-jewellers/products",
    imagePublicId: "private-cloudinary-id",
    createdAt: "2026-12-01T00:00:00.000Z",
    published: true,
  });
  await database.ref("products/draft-kada").set({
    name: "Unpublished Kada",
    category: "Kada",
    metal: "Gold",
    audience: "men",
    weightGrams: 10,
    published: false,
  });

  const response = await request(app)
    .get("/api/products")
    .expect("Cache-Control", "no-store")
    .expect(200);

  assert.deepEqual(response.body.products, [
    {
      id: "published-kada",
      name: "Men's Gold Kada",
      price: null,
      category: "Kada",
      metal: "Gold",
      audience: "men",
      weightGrams: 12.5,
      description: "Gold kada",
      featured: true,
      imageUrl: "https://images.example/kada.jpg",
      published: true,
    },
  ]);
});

test("returns API health and a JSON 404 for unknown API routes", async () => {
  const { app } = await createTestApp();

  await request(app).get("/api/health").expect(200, { status: "ok" });
  await request(app)
    .get("/api/not-a-route")
    .expect("Content-Type", /application\/json/)
    .expect(404, { error: "API route not found." });
});

test("admin updates manual metal rates and only the public read endpoint exposes them", async () => {
  const { app, database } = await createTestApp();
  const emptyRates = {
    gold24kPerGram: null,
    gold22kPerGram: null,
    silverPerGram: null,
    diamondPerGram: null,
  };
  await request(app)
    .get("/api/gold-rates")
    .expect("Cache-Control", "no-store")
    .expect(200, { rates: emptyRates, updatedAt: null });
  await request(app).get("/api/admin/gold-rates").expect(401);
  await request(app)
    .post("/api/admin/gold-rates")
    .send(emptyRates)
    .expect(401);

  const agent = request.agent(app);
  const { csrfToken } = await signIn(agent);
  const rates = {
    gold24kPerGram: 9200,
    gold22kPerGram: 8433.33,
    silverPerGram: 118,
    diamondPerGram: 62000,
  };
  await agent
    .post("/api/admin/gold-rates")
    .set("X-CSRF-Token", csrfToken)
    .send({ ...rates, diamondPerGram: 0 })
    .expect(400);

  const saved = await agent
    .post("/api/admin/gold-rates")
    .set("X-CSRF-Token", csrfToken)
    .send(rates)
    .expect(200);
  assert.deepEqual(saved.body.rates, rates);
  assert.ok(Number.isFinite(Date.parse(saved.body.updatedAt)));
  assert.deepEqual(database.data.settings.goldRates, {
    ...rates,
    updatedAt: saved.body.updatedAt,
  });

  await request(app)
    .get("/api/gold-rates")
    .expect(200, { rates, updatedAt: saved.body.updatedAt });
});

test("authenticates, enforces CSRF, uploads and deletes products, then invalidates logout", async () => {
  const { app, database, cloudinary } = await createTestApp();
  const agent = request.agent(app);
  const { csrfToken, login } = await signIn(agent);
  assert.equal(login.status, 200);
  assert.equal(login.body.authenticated, true);

  await agent.get("/api/admin/products").expect(200, { products: [] });
  await agent.post("/api/auth/logout").expect(403);

  const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const created = await agent
    .post("/api/admin/products")
    .set("X-CSRF-Token", csrfToken)
    .field("name", "Gold Ring")
    .field("price", "25000")
    .field("category", "Ring")
    .field("metal", "Gold")
    .field("audience", "women")
    .field("weightGrams", "4.5")
    .field("description", "A product test.")
    .field("featured", "true")
    .attach("image", png, { filename: "ring.png", contentType: "image/png" })
    .expect(201);

  assert.equal(created.body.product.name, "Gold Ring");
  assert.equal(created.body.product.price, 25000);
  assert.equal(created.body.product.audience, "women");
  assert.equal(created.body.product.weightGrams, 4.5);
  assert.equal(created.body.product.published, true);
  assert.equal(created.body.product.featured, true);
  assert.equal(created.body.product.imageProvider, "cloudinary");
  assert.equal(created.body.product.imageFolder, "porwal-jewellers/products");
  assert.equal(cloudinary.files.size, 1);
  assert.equal(cloudinary.uploadOptions[0].folder, "porwal-jewellers/products");
  assert.deepEqual(cloudinary.uploadOptions[0].allowed_formats, [
    "jpg",
    "jpeg",
    "png",
    "webp",
  ]);
  assert.equal(Object.keys(database.data.products).length, 1);
  await agent.get("/api/admin/products").expect(200, {
    products: [created.body.product],
  });

  await agent
    .delete(`/api/admin/products/${created.body.product.id}`)
    .set("X-CSRF-Token", csrfToken)
    .expect(200, { deleted: true, imageCleanupWarning: false });
  assert.equal(cloudinary.files.size, 0);
  assert.deepEqual(cloudinary.destroyCalls, [created.body.product.imagePublicId]);
  assert.equal(database.data.products[created.body.product.id], undefined);

  await agent.post("/api/auth/logout").set("X-CSRF-Token", csrfToken).expect(204);
  await agent.get("/api/admin/products").expect(401);
});

test("validates uploaded image content and file size", async () => {
  const { app } = await createTestApp();
  const agent = request.agent(app);
  const { csrfToken } = await signIn(agent);

  await agent
    .post("/api/admin/products")
    .set("X-CSRF-Token", csrfToken)
    .field("name", "Gold Ring")
    .field("price", "25000")
    .field("category", "Ring")
    .field("metal", "Gold")
    .field("audience", "women")
    .field("weightGrams", "4.5")
    .attach("image", Buffer.from("not an image"), {
      filename: "ring.jpg",
      contentType: "image/jpeg",
    })
    .expect(400, {
      error: "The uploaded file is not a valid JPG, PNG, or WebP image.",
    });

  await agent
    .post("/api/admin/products")
    .set("X-CSRF-Token", csrfToken)
    .field("name", "Gold Ring")
    .field("price", "25000")
    .field("category", "Ring")
    .field("metal", "Gold")
    .field("audience", "women")
    .field("weightGrams", "4.5")
    .attach("image", Buffer.alloc(5 * 1024 * 1024 + 1), {
      filename: "large.jpg",
      contentType: "image/jpeg",
    })
    .expect(413, { error: "Image files must be 5 MB or smaller." });
});

test("saves and lists a product without an image", async () => {
  const { app, database, cloudinary } = await createTestApp();
  const agent = request.agent(app);
  const { csrfToken } = await signIn(agent);
  const created = await agent
    .post("/api/admin/products")
    .set("X-CSRF-Token", csrfToken)
    .field("name", "Plain Gold Ring")
    .field("category", "Ring")
    .field("metal", "Gold")
    .field("audience", "men")
    .field("weightGrams", "6")
    .expect(201);

  assert.equal(created.body.product.price, null);
  assert.equal(created.body.product.audience, "men");
  assert.equal(created.body.product.weightGrams, 6);
  assert.equal(created.body.product.imageUrl, null);
  assert.equal("imagePublicId" in created.body.product, false);
  assert.equal(cloudinary.files.size, 0);
  assert.equal(cloudinary.uploadOptions.length, 0);
  assert.deepEqual((await agent.get("/api/admin/products").expect(200)).body, {
    products: [created.body.product],
  });
  assert.equal(Object.keys(database.data.products).length, 1);
});

test("returns a safe Cloudinary authentication error without writing a product", async () => {
  const uploadError = new Error("private provider details");
  uploadError.http_code = 401;
  const { app, database } = await createTestApp({
    cloudinary: createCloudinary({ uploadError }),
  });
  const agent = request.agent(app);
  const { csrfToken } = await signIn(agent);
  const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  await agent
    .post("/api/admin/products")
    .set("X-CSRF-Token", csrfToken)
    .field("name", "Gold Ring")
    .field("price", "25000")
    .field("category", "Ring")
    .field("metal", "Gold")
    .field("audience", "women")
    .field("weightGrams", "4.5")
    .attach("image", png, { filename: "ring.png", contentType: "image/png" })
    .expect(503, {
      error: "Cloudinary authentication failed. Check the server Cloudinary configuration.",
    });
  assert.equal(Object.keys(database.data.products || {}).length, 0);
});

test("does not delete images whose Cloudinary ownership cannot be confirmed", async () => {
  const cloudinary = createCloudinary();
  const { app, database } = await createTestApp({ cloudinary });
  await database.ref("products/legacy-product").set({
    name: "Legacy product",
    storagePath: "product-images/legacy.jpg",
  });
  await database.ref("products/shared-product").set({
    name: "Shared product",
    imageProvider: "cloudinary",
    imageFolder: "porwal-jewellers/products",
    imagePublicId: "shared-public-id",
  });
  cloudinary.files.set("legacy-product", Buffer.from("legacy"));
  cloudinary.files.set("shared-public-id", Buffer.from("shared"));

  const agent = request.agent(app);
  const { csrfToken } = await signIn(agent);
  await agent
    .delete("/api/admin/products/legacy-product")
    .set("X-CSRF-Token", csrfToken)
    .expect(200);
  await agent
    .delete("/api/admin/products/shared-product")
    .set("X-CSRF-Token", csrfToken)
    .expect(200);

  assert.deepEqual(cloudinary.destroyCalls, []);
  assert.equal(cloudinary.files.size, 2);
});
