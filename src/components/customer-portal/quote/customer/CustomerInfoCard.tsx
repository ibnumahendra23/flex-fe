import { Card } from "@/components/ui/card";
import { formatAddressToString } from "@/utils/format";
import { AddressRes } from "@/zustand/types/addressT";
import { LeadRes } from "@/zustand/types/leadT";

interface CustomerInfoCardProps {
  leads: LeadRes[];
  address: AddressRes
}

export const CustomerInfoCard = ({ leads, address }: CustomerInfoCardProps) => {
  return (
    <Card className="p-4">
      <div className="grid grid-cols-12 gap-4 text-[14px]">
        <div className="col-span-12 sm:col-span-6">
          <h3 className="text-muted-foreground">Klant</h3>
          <div className="flex flex-wrap gap-2 mt-1">
            {leads?.map((l) => (
              <span
                key={l.id}
                className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-200"
              >
                {l.name}
              </span>
            ))}
          </div>
        </div>
        <div className="col-span-12 sm:col-span-6">
          <h3 className="text-muted-foreground">E-mail</h3>
          <p className="font-medium">{leads?.[0]?.email || "-"}</p>
        </div>
        <div className="col-span-12 sm:col-span-6">
          <h3 className="text-muted-foreground">Telefoon</h3>
          <p className="font-medium">{leads?.[0]?.phone || "-"}</p>
        </div>
        <div className="col-span-12 sm:col-span-6">
          <h3 className="text-muted-foreground">Adres</h3>
          <p className="font-medium">{formatAddressToString(address)}</p>
        </div>
      </div>
    </Card>
  );
};
