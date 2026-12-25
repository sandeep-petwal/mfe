import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { federation } from "@module-federation/vite";

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "checkout",
      dts: false,
      filename: "remoteEntry.js",
      exposes: { "./CheckoutPage": "./src/CheckoutPage.tsx" },
      shared: {
        react: { singleton: true, requiredVersion: "19.3.1" },
        "react-dom": { singleton: true, requiredVersion: "19.3.1" },
      },
    }),
  ],
  server: { port: 5001, strictPort: true, origin: "http://localhost:5001" },
  preview: { port: 5001, strictPort: true },
});
