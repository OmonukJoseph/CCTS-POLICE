const admin = require('firebase-admin');
const path = require('path');

// Initialize Firebase Admin SDK
let firebaseApp;

try {
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_KEY || 
    path.join(__dirname, '../config/ccts-police-firebase-adminsdk-fbsvc-2df146df0a.json');
  
  const serviceAccount = require(serviceAccountPath);

  firebaseApp = admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });

  console.log('Firebase Admin SDK initialized successfully');
} catch (error) {
  console.error('Error initializing Firebase Admin SDK:', error.message);
  console.error('Please ensure firebase-service-account-key.json is in the config folder');
}

// Verify Firebase ID token
const verifyToken = async (idToken) => {
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    return decodedToken;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

module.exports = {
  admin,
  verifyToken,
};

