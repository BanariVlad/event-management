import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from "firebase/app";
// @ts-ignore
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDXSC75BkPYAq26a29D1FdpUBDVvHuigcM",
  authDomain: "convertix-59575.firebaseapp.com",
  projectId: "convertix-59575",
  storageBucket: "convertix-59575.firebasestorage.app",
  messagingSenderId: "125705670890",
  appId: "1:125705670890:web:384462ca2c803251588793",
};

let app;
let auth;

if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
  // Initialize Auth with persistence for React Native
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} else {
  app = getApp();
  // @ts-ignore
  auth = getAuth(app);
  // Ensure persistence is set even when retrieving existing app instance
  // Note: initializeAuth usually handles this once, but in some hot-reload scenarios in RN,
  // explicitly setting it might be safer or just relying on the initial init is enough.
  // The error 'network-request-failed' usually implies network blocking or config issues.
}

// Initialize Firestore with long polling to avoid Metro transport errors
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});

export { auth };
