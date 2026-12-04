const path = require("node:path");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const cloudinary = require("cloudinary").v2;
const { applicationDefault, initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getDatabase } = require("firebase-admin/database");
const { createApp } = require("./app");
const { openBrowserOnListening } = require("./openBrowser");

dotenv.config({ path: path.join(__dirname, ".env") });

async function start() {
  const {
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
    SESSION_SECRET,
    FIREBASE_PROJECT_ID,
    FIREBASE_DATABASE_URL,
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
    FRONTEND_ORIGIN: frontendOrigin = "http://localhost:5000",
    PORT = "5000",
  } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !SESSION_SECRET) {
    throw new Error("Set ADMIN_EMAIL, ADMIN_PASSWORD, and SESSION_SECRET in server/.env.");
  }
  if (SESSION_SECRET.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters.");
  }
  if (!FIREBASE_PROJECT_ID || !FIREBASE_DATABASE_URL) {
    throw new Error("Set the Firebase project ID and Realtime Database URL in server/.env.");
  }
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error("Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env.");
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });

  const firebaseApp = initializeApp(
    {
      credential: applicationDefault(),
      projectId: FIREBASE_PROJECT_ID,
      databaseURL: FIREBASE_DATABASE_URL,
    },
    "porwal-jewellers-admin"
  );
  const database = getDatabase(firebaseApp);
  const firebaseAuth = getAuth(firebaseApp);
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  const app = createApp({
    database,
    firebaseAuth,
    cloudinary,
    adminEmail: ADMIN_EMAIL,
    passwordHash,
    frontendOrigin,
  });

  const server = app.listen(Number(PORT));
  server.once("listening", () => {
    console.log(`Porwal Jewellers admin API listening on port ${PORT}.`);
  });
  openBrowserOnListening(server, `http://localhost:${PORT}`);
}

start().catch((error) => {
  console.error("Unable to start the admin API:", error.message);
  process.exitCode = 1;
});
