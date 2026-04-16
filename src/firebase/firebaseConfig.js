// ============================================================
// FIREBASE CONFIGURATION
// Replace these values with your own Firebase project config
// Get them from: Firebase Console → Project Settings → Your Apps
// ============================================================
export const FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
}

// ============================================================
// To enable Firebase:
// 1. Go to https://console.firebase.google.com
// 2. Create a new project (or use existing)
// 3. Enable Realtime Database (in "Build" section)
// 4. Set database rules to allow read/write (for development):
//    { "rules": { ".read": true, ".write": true } }
// 5. Copy your Firebase config above
// ============================================================
