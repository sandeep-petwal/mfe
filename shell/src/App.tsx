import { lazy, Suspense, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";

const CheckoutPage = lazy(() => import("checkout/CheckoutPage"));

export default function App() {
  const [orderedQty, setOrderedQty] = useState<number | null>(null);

  return (
    <main>
      <h1>Shell</h1>
      <ErrorBoundary fallback={<p>Checkout is unavailable</p>}>
        <Suspense fallback={<p>Loading checkout…</p>}>
          <CheckoutPage onOrder={setOrderedQty} />
        </Suspense>
      </ErrorBoundary>
      <p>Ordered quantity: {orderedQty ?? "No order yet"}</p>
    </main>
  );
}
