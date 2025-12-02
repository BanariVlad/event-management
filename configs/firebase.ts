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
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} else {
  app = getApp();
  // @ts-ignore
  auth = getAuth(app);
}

export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});

export { auth };
