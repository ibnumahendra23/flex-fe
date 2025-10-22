// PaymentStripe.tsx
import { useStripe, useElements, PaymentElement } from "@stripe/react-stripe-js";
import { useState } from "react";
import { Button } from "../button";
import { StripeElementType, StripePaymentElementChangeEvent } from "@stripe/stripe-js";

export default function PaymentStripe({ onBack }: { onBack?: () => void }) {
    const stripe = useStripe();
    const elements = useElements();
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!elements || !stripe) return;

        const { error: submitError } = await elements.submit();
        if (submitError) {
            setErrorMessage(submitError.message || "Unexpected error.");
            return;
        }

        // Karena kita pakai mode: 'setup' (menyimpan metode), panggil confirmSetup:
        const { error } = await stripe.confirmSetup({
            clientSecret: "cuss_secret_THXJJ2jjtjz8lZzUT1XRShZEyI74Xl85hFjljVgknvJy2e6",
            elements,
            confirmParams: {
                return_url: import.meta.env.VITE_APP_URL + "/payment/confirm",
            },
            redirect: "always",
        });

        if (error) setErrorMessage(error.message || "Unexpected error.");
        else setErrorMessage(null);
    };

    const handleOnChange = (event: StripePaymentElementChangeEvent) => {
        setErrorMessage(null);
    }

    const handleOnBlur = (event: {
        elementType: StripeElementType;
    }) => {
        // console.log(event);
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <PaymentElement options={{ layout: "accordion" }} onChange={handleOnChange} onBlur={handleOnBlur} />
            {errorMessage && <div className="text-red-500 text-sm">{errorMessage}</div>}
            <div className="flex items-center justify-between">
                {onBack && (
                    <Button variant="outline" type="button" onClick={onBack}>
                        Back
                    </Button>
                )}
                <Button type="submit" loading={!stripe || !elements} >
                    <img
                        width="24"
                        height="24"
                        src="https://img.icons8.com/external-tal-revivo-bold-tal-revivo/24/FFFFFF/external-stripe-to-make-and-receive-payments-over-the-internet-logo-bold-tal-revivo.png" alt="external-stripe-to-make-and-receive-payments-over-the-internet-logo-bold-tal-revivo"
                        className="inline-block mr-2"
                    />
                    Save
                </Button>
            </div>
        </form>
    );
}