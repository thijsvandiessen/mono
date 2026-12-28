import path from "node:path";

import { defineReactConfig } from "@mono/vitest-config";

export default defineReactConfig({
  resolve: {
    alias: {
      "@mono/data": path.resolve(import.meta.dirname, "../data/src"),
    },
  },
});
