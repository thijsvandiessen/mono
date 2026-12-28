import { env } from "@mono/utils";
import { cert, getApps, initializeApp } from "firebase-admin/app";

const appName = "brullop";

/** Created on first use, so the app also builds without credentials. */
export const adminApp = () =>
  getApps().find((app) => app.name === appName) ??
  initializeApp(
    {
      credential: cert({
        projectId: env.firebaseProjectId() ?? "",
        clientEmail: env.firebaseClientEmail() ?? "",
        privateKey: env.firebasePrivateKey()?.replaceAll("\\n", "\n") ?? "",
      }),
    },
    appName,
  );
