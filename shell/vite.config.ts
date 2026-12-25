import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { federation } from "@module-federation/vite";

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "shell",
      dts: false,
      remotes: {
        checkout: {
          type: "module",
          name: "checkout",
          entry: "http://localhost:5001/remoteEntry.js",
          entryGlobalName: "checkout",
          shareScope: "default",
        },
      },
      shared: {
        react: { singleton: true, requiredVersion: "19.3.1" },
        "react-dom": { singleton: true, requiredVersion: "19.3.1" },
      },
    }),
  ],
  server: { port: 5000, strictPort: true, origin: "http://localhost:5000" },
  preview: { port: 5000, strictPort: true },
});
