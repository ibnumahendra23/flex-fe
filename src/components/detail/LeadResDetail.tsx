import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { formatAddressToString } from "@/utils/format";
import { AddressRes } from "@/zustand/types/addressT";
import { LeadRes } from "@/zustand/types/leadT";
import { Link } from "react-router-dom";

interface LeadResDetailProps {
    leads: LeadRes[],
    address: AddressRes
}

export default function LeadResDetail({ leads, address }: LeadResDetailProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Klant</CardTitle>
                <CardDescription>
                    Informatie over de klant gekoppeld aan deze offerte.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-12 gap-4 text-[14px]">
                <div className="col-span-12 sm:col-span-6">
                    <h3 className="text-muted-foreground">Klant</h3>
                    {leads?.map((l) => (
                        <Link
                            to={`/lead/${l.id}`}
                            key={l.id}
                            className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium link-primary ring-1 ring-inset ring-blue-200"
                        >
                            {l.name}
                        </Link>
                    ))}
                </div>
                <div className="col-span-12 sm:col-span-6">
                    <h3 className="text-muted-foreground">E-mail</h3>
                    <p className="font-medium">{leads[0]?.email || "-"}</p>
                </div>
                <div className="col-span-12 sm:col-span-6">
                    <h3 className="text-muted-foreground">Telefoon</h3>
                    <p className="font-medium">{leads[0]?.phone || "-"}</p>
                </div>
                <div className="col-span-12 sm:col-span-6">
                    <h3 className="text-muted-foreground">Adres</h3>
                    <p className="font-medium">{formatAddressToString(address)}</p>
                </div>
            </CardContent>
        </Card>
    )
}