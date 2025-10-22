// StripeWrapper.tsx
import { useEffect, useState } from "react";
// import PaymentStripe from "./PaymentStripe";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe, StripeElementsOptions } from "@stripe/stripe-js";
import PaymentStripe from ".";
import { useCreateMyCustomerSession, useCreateMyIntent } from "@/zustand/hooks/useSetting";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PK!);

export default function StripeWrapper() {
    const [clientSecret, setClientSecret] = useState<string | null>(null);
    const [customerSessionClientSecret, setCustomerSessionClientSecret] = useState<string | null>(null);

    const createMyIntentZ = useCreateMyIntent();
    const createMyCustomerSessionZ = useCreateMyCustomerSession();

    // useEffect(() => {
    //     // BE kamu harus mengembalikan customer_session_client_secret
    //     fetch("/create-customer-session", { method: "POST" })
    //         .then((r) => r.json())
    //         .then((d) => setClientSecret(d.customer_session_client_secret));
    // }, []);

    useEffect(() => {
        const fetchIntent = async () => {
            createMyIntentZ.mutateAsync()
                .then((data) => {
                    const { result } = data;
                    if (result.client_secret) {
                        setClientSecret(result.client_secret);
                    }
                })

            createMyCustomerSessionZ.mutateAsync()
                .then((data) => {
                    const { result } = data;
                    if (result.customer_session_client_secret) {
                        setCustomerSessionClientSecret(result.customer_session_client_secret);
                    }
                })
        };
        fetchIntent();
    }, []);


    if (!clientSecret) return <div>Loading…</div>;

    // ⚠️ Pilih salah satu mode sesuai tujuan:
    // - Hanya MENYIMPAN metode: mode 'setup' (tanpa amount/currency)
    // - Bayar sekarang/Deferred: mode 'payment' (butuh amount/currency)

    // TODO: Aktifkan jika sudah menemukan cara saved payment
    const elementsOptions: StripeElementsOptions = {
        // Untuk use-case “save payment method” (trial), ini lebih pas:
        mode: "setup", // <= ganti ke 'payment' jika kamu memang mau flow pembayaran
        currency: "eur", // Stripe minta currency walau setup
        customerSessionClientSecret: customerSessionClientSecret!,
        // clientSecret: clientSecret,
        // setupFutureUsage: 'off_session',
        appearance: {
            theme: 'stripe',
        },
    } as const;

    console.log("clientSecret", clientSecret);
    console.log("customerSessionClientSecret", customerSessionClientSecret);

    return (
        <Elements
            stripe={stripePromise}
            options={{
                clientSecret: customerSessionClientSecret!,
            }}
        // options={elementsOptions}
        >
            <PaymentStripe />
        </Elements>
    );
}