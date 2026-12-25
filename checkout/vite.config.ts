import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { federation } from "@module-federation/vite";

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "checkout",
      // Use the shell's handwritten remote declaration instead of generated types.
      dts: false,
      filename: "remoteEntry.js",
      // Public module name -> local source file (not the standalone entry).
      exposes: { "./CheckoutPage": "./src/CheckoutPage.tsx" },
      // Both apps agree on versions and reuse one instance of each shared package.
      shared: {
        react: { singleton: true, requiredVersion: "19.3.1" },
        "react-dom": { singleton: true, requiredVersion: "19.3.1" },
      },
    }),
  ],
  // Fail if the port is occupied: the host relies on a stable remote URL.
  server: { port: 5001, strictPort: true, origin: "http://localhost:5001" },
  preview: { port: 5001, strictPort: true },
});
