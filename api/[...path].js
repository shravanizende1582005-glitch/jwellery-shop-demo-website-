const bcrypt = require("bcryptjs");
const cloudinary = require("cloudinary").v2;
const {
  initializeApp,
  cert,
  getApps,
} = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getDatabase } = require("firebase-admin/database");
const { createApp } = require("../server/app");

let appPromise;

async function createVercelApp() {
  const {
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
    SESSION_SECRET,
    FIREBASE_PROJECT_ID,
    FIREBASE_DATABASE_URL,
    FIREBASE_SERVICE_ACCOUNT_BASE64,
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
    FRONTEND_ORIGIN,
  } = process.env;

  const required = {
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
    SESSION_SECRET,
    FIREBASE_PROJECT_ID,
    FIREBASE_DATABASE_URL,
    FIREBASE_SERVICE_ACCOUNT_BASE64,
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
    FRONTEND_ORIGIN,
  };

  const missing = Object.entries(required)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }

  if (SESSION_SECRET.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters.");
  }

  const serviceAccount = JSON.parse(
    Buffer.from(FIREBASE_SERVICE_ACCOUNT_BASE64, "base64").toString("utf8")
  );

  if (serviceAccount.project_id !== FIREBASE_PROJECT_ID) {
    throw new Error("Firebase service account project does not match FIREBASE_PROJECT_ID.");
  }

  const appName = "porwal-jewellers-vercel-admin";

  const firebaseApp =
    getApps().find((app) => app.name === appName) ||
    initializeApp(
      {
        credential: cert(serviceAccount),
        projectId: FIREBASE_PROJECT_ID,
        databaseURL: FIREBASE_DATABASE_URL,
      },
      appName
    );

  const database = getDatabase(firebaseApp);
  const firebaseAuth = getAuth(firebaseApp);

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

  return createApp({
    database,
    firebaseAuth,
    cloudinary,
    adminEmail: ADMIN_EMAIL,
    passwordHash,
    frontendOrigin: FRONTEND_ORIGIN,
    secureCookies: true,
    serveFrontend: false,
  });
}

module.exports = async (request, response) => {
  try {
    appPromise ||= createVercelApp();
    const app = await appPromise;
    return app(request, response);
  } catch (error) {
    appPromise = undefined;
    console.error("Unable to initialize Porwal Jewellers API:", error.message);

    return response.status(500).json({
      error: "The server could not initialize. Check deployment configuration.",
    });
  }
};

module.exports.config = {
  api: {
    bodyParser: false,
  },
};
