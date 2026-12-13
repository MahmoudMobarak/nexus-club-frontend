import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, OAuthProvider, connectAuthEmulator } from 'firebase/auth'
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

/**
 * The app works in two modes:
 *  - "firestore": all six VITE_FIREBASE_* values are set.
 *  - "demo":      no config yet, so data lives in localStorage. Every screen
 *                 and permission check still works for review and training.
 */
export const isFirebaseConfigured = Boolean(config.apiKey && config.projectId && config.appId)
export const dataMode = isFirebaseConfigured ? 'firestore' : 'demo'

let app = null
let auth = null
let db = null
let googleProvider = null
let microsoftProvider = null

if (isFirebaseConfigured) {
  app = getApps().length ? getApp() : initializeApp(config)
  auth = getAuth(app)
  db = getFirestore(app)

  googleProvider = new GoogleAuthProvider()
  googleProvider.setCustomParameters({ prompt: 'select_account' })

  // School SSO via Microsoft (Azure AD / Entra ID).
  microsoftProvider = new OAuthProvider('microsoft.com')
  microsoftProvider.setCustomParameters({ prompt: 'select_account' })

  if (import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true') {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectFirestoreEmulator(db, '127.0.0.1', 8080)
  }
}

export { app, auth, db, googleProvider, microsoftProvider }
