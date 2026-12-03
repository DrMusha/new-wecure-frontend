import { CardPaymentReturn } from "@/components/card-payment-return";

export const metadata = {
  title: "Card payment status | WeCure",
  description: "Confirming your secure card payment.",
};

export default function CardPaymentReturnPage() {
  return <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6"><CardPaymentReturn /></main>;
}
