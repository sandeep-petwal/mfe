import { useState } from "react";
import styles from "./CheckoutPage.module.css";

// This prop is the contract shared with the shell. Keeping it optional also
// lets the same component run on checkout's standalone page.
export interface CheckoutPageProps {
  onOrder?: (qty: number) => void;
}

export default function CheckoutPage({ onOrder }: CheckoutPageProps) {
  // Checkout owns the current quantity; the shell owns the submitted quantity.
  const [qty, setQty] = useState(1);

  return (
    <section className={styles.card} aria-labelledby="checkout-heading">
      <p className={styles.eyebrow}>Your order</p>
      <h2 id="checkout-heading" className={styles.heading}>Checkout v1</h2>
      <p className={styles.description}>Choose a quantity, then place your order.</p>
      <div className={styles.actions}>
        <button className={styles.quantity} onClick={() => setQty((value) => value + 1)}>
          Quantity: {qty} <span aria-hidden="true">+</span>
        </button>
        {/* This calls the parent's function in the browser; there is no API request. */}
        <button className={styles.primary} onClick={() => onOrder?.(qty)}>Place order</button>
      </div>
    </section>
  );
}
