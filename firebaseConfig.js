import { initializeApp, getApps, getApp } from "firebase/app";
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
} from "firebase/auth";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";
import { initializeFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDmrA0_dLL7w54-1upgRHfy5CTQbZPuaU0",
  authDomain: "fir-1-3b7cd.firebaseapp.com",
  projectId: "fir-1-3b7cd",
  storageBucket: "fir-1-3b7cd.appspot.com",
  messagingSenderId: "19187135983",
  appId: "1:19187135983:web:4c65af15db91158e4eb21a",
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

let auth;
try {
  auth = getAuth(app);
} catch {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage),
  });
}

const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  useFetchStreams: false,
});

export { app, auth, db };
