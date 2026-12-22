"use client";

import { env } from "@mono/utils";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getPerformance } from "firebase/performance";
import React from "react";

import { firebaseApp } from "../utils/firebase";

async function startFirebaseAnalytics() {
  if (!env.firebaseAppId() || !(await isSupported())) return;
  getAnalytics(firebaseApp);
  getPerformance(firebaseApp);
}

export const Analytics: React.FC = () => {
  React.useEffect(() => {
    void startFirebaseAnalytics();
  }, []);

  const token = env.cloudflareAnalyticsToken();
  if (!token) return null;

  return (
    <script
      defer
      src="https://static.cloudflareinsights.com/beacon.min.js"
      data-cf-beacon={JSON.stringify({ token })}
    />
  );
};
