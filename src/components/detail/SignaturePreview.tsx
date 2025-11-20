export default function SignaturePreview({
    customer_signature,
    customer_name }:
    {
        customer_signature?: string | null | undefined;
        customer_name?: string | null | undefined
    }) {
    return customer_signature && (
        <div className="mt-10 flex justify-end">
            <div className="text-right space-y-1">
                <p className="text-sm font-semibold text-primary text-center">
                    Handtekening klant
                </p>
                <img
                    src={customer_signature}
                    alt="Klant handtekening"
                    className="w-[200px] h-auto object-contain ml-auto"
                />
                <p className="text-sm font-medium text-center">
                    {customer_name || "Onbekende klant"}
                </p>
            </div>
        </div>
    );
}