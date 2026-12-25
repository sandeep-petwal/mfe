declare module "checkout/CheckoutPage" {
  import type { ComponentType } from "react";

  interface CheckoutPageProps {
    onOrder?: (qty: number) => void;
  }

  const CheckoutPage: ComponentType<CheckoutPageProps>;
  export default CheckoutPage;
}
