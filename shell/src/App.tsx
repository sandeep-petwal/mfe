import { lazy, Suspense, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import "./App.css";

// "checkout" is the remote alias in vite.config.ts; "CheckoutPage" is its
// exposed module. Federation loads its code from checkout's server at runtime.
// Declare lazy outside App so re-renders reuse the same component definition.
const CheckoutPage = lazy(() => import("checkout/CheckoutPage"));

export default function App() {
  const [orderedQty, setOrderedQty] = useState<number | null>(null);

  return (
    <main className="shell-page">
      <header className="shell-header">
        <p className="shell-eyebrow">A small storefront</p>
        <h1>Shell</h1>
        <p>Everything you need to finish your order.</p>
      </header>
      {/* Import/render failures reach the boundary; pending imports reach Suspense. */}
      <ErrorBoundary fallback={<p className="shell-message shell-error" role="alert">Checkout is unavailable</p>}>
        <Suspense fallback={<p className="shell-message" role="status">Loading checkout…</p>}>
          {/* The remote calls this setter through an ordinary React callback prop. */}
          <CheckoutPage onOrder={setOrderedQty} />
        </Suspense>
      </ErrorBoundary>
      <p className="shell-order" role="status">
        <span>Ordered quantity</span>
        <strong>{orderedQty ?? "No order yet"}</strong>
      </p>
    </main>
  );
}
