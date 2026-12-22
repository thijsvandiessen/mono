import { env } from "@mono/utils";
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

export const firebaseApp = initializeApp({
  apiKey: env.firebaseApiKey() ?? "",
  authDomain: env.firebaseAuthDomain() ?? "",
  projectId: env.firebaseProjectId() ?? "",
  storageBucket: env.firebaseStorageBucket() ?? "",
  messagingSenderId: env.firebaseMessagingSenderId() ?? "",
  appId: env.firebaseAppId() ?? "",
});

/** Call it in the browser only: it throws without an API key, which a build doesn't have. */
export const firebaseAuth = () => getAuth(firebaseApp);
