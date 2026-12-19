import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "uec-atlas",
    compatibilityDate: "2026-12-16",
    compatibilityFlags: ["nodejs_compat", "global_fetch_strictly_public"],
    observability: {
      logs: {
        enabled: true,
        headSamplingRate: 1,
        invocationLogs: true,
        persist: true,
      },
    },
    env: {
      SITE: bindings.text("https://uec-atlas.org/"),
      SPARQL_ENDPOINT: bindings.text("https://sparql.uec-atlas.org/"),
    },
  },
});
