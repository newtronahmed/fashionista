import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  // Declare your Neon services here
  auth: false,
  // Branch policy: per-branch tuning
  branch: (branch) => {
    if (branch.isDefault || branch.name === "staging") {
      // Production (default) and long-lived staging never expire.
      return {};
    }
    if (!branch.exists) {
      // Preview / feature Neon branches: auto-expire
      return { ttl: "7d" };
    }
    return {};
  },
});
