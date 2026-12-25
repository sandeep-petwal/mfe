import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./CheckoutPage";
import "./standalone.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing root element");
// Only the standalone entry mounts a React root. The shell imports CheckoutPage
// directly and renders it inside the shell's existing root instead.
createRoot(root).render(
  <StrictMode>
    <main className="checkout-standalone"><App /></main>
  </StrictMode>,
);
