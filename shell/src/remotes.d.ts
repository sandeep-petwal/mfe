// Compile-time contract only: keep these props compatible with checkout.
// This declaration does not fetch the remote or check its deployed code.
declare module "checkout/CheckoutPage" {
  import type { ComponentType } from "react";

  interface CheckoutPageProps {
    onOrder?: (qty: number) => void;
  }

  const CheckoutPage: ComponentType<CheckoutPageProps>;
  export default CheckoutPage;
}
