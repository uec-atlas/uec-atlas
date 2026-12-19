import cloudflare from "@astrojs/cloudflare";
import vue from "@astrojs/vue";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { iconSpritePlugin } from "./icon-plugin";

export default defineConfig({
  site: process.env.SITE,
  adapter: cloudflare(),
  output: "server",

  security: {
    checkOrigin: false,
  },

  integrations: [vue()],
  vite: {
    plugins: [tailwindcss(), iconSpritePlugin()],
    optimizeDeps: {
      rolldownOptions: {
        transform: {
          target: "esnext",
        },
      },
    },
    define: {
      __dirname: '""',
      __filename: '""',
    },
  },
});
