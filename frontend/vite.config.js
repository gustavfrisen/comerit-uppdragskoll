import { defineConfig } from "vite";

export default defineConfig({
  server: {
    // Webbläsaren anropar /api på frontendens port. Vite skickar anropet vidare i Docker-nätverket.
    proxy: { "/api": "http://backend:8080" },
  },
});
