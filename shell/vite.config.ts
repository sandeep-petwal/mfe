import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { federation } from "@module-federation/vite";

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "shell",
      // Use the shell's handwritten remote declaration instead of generated types.
      dts: false,
      // Resolves import("checkout/CheckoutPage") to this remote at runtime.
      remotes: {
        checkout: {
          type: "module", // Vite publishes an ES module remote entry.
          name: "checkout",
          entry: "http://localhost:5001/remoteEntry.js",
          entryGlobalName: "checkout",
          shareScope: "default",
        },
      },
      // Both apps agree on versions and reuse one instance of each shared package.
      shared: {
        react: { singleton: true, requiredVersion: "19.3.1" },
        "react-dom": { singleton: true, requiredVersion: "19.3.1" },
      },
    }),
  ],
  // Fail if the port is occupied: the host relies on a stable remote URL.
  server: { port: 5000, strictPort: true, origin: "http://localhost:5000" },
  preview: { port: 5000, strictPort: true },
});
