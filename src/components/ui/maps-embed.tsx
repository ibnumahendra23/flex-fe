import { formatAddressToString } from "@/utils/format";
import { AddressRes } from "@/zustand/types/addressT";

export default function MapsEmbed({ address, width, height }: { address: AddressRes, width?: string, height?: string }) {
    const query = encodeURIComponent(formatAddressToString(address));
    const src = `https://www.google.com/maps?q=${query}&output=embed`;

    return (
        <iframe
            title="Google Maps"
            src={src}
            width={width || "100%"}
            height={height || "400"}
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
        />
    );
}