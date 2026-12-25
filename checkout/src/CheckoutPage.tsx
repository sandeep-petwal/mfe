import { useState } from "react";

export interface CheckoutPageProps {
  onOrder?: (qty: number) => void;
}

export default function CheckoutPage({ onOrder }: CheckoutPageProps) {
  const [qty, setQty] = useState(1);

  return (
    <section>
      <h2>Checkout v1</h2>
      <button onClick={() => setQty((value) => value + 1)}>Quantity: {qty}</button>{" "}
      <button onClick={() => onOrder?.(qty)}>Place order</button>
    </section>
  );
}
