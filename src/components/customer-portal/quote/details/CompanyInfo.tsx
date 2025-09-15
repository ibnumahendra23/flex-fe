import { Card } from "@/components/ui/card";
import { formatAddressToString } from "@/utils/format";
import { CompanyRes } from "@/zustand/types/companyT";

interface CompanyInfoProps {
  company: CompanyRes | null;
}

export const CompanyInfo = ({ company }: CompanyInfoProps) => {
  return (
    <Card className="p-4">
      <div className="grid grid-cols-12 gap-4 text-[14px]">
        <div className="col-span-12 sm:col-span-12">
          <p className="text-muted-foreground">Bedrijfsnaam</p>
          <p className="font-medium">{company?.name || "-"}</p>
        </div>

        <div className="col-span-12 sm:col-span-6">
          <p className="text-muted-foreground">E-mail</p>
          <p className="font-medium">{company?.email || "-"}</p>
        </div>
        <div className="col-span-12 sm:col-span-6">
          <p className="text-muted-foreground">Telefoon</p>
          <p className="font-medium">{company?.phone || "-"}</p>
        </div>

        <div className="col-span-12 sm:col-span-6">
          <p className="text-muted-foreground">BTW</p>
          <p className="font-medium">{company?.vat_number || "-"}</p>
        </div>
        <div className="col-span-12 sm:col-span-6">
          <p className="text-muted-foreground">KVK</p>
          <p className="font-medium">{company?.kvk_number || "-"}</p>
        </div>

        <div className="col-span-12 sm:col-span-12">
          <p className="text-muted-foreground">Adres</p>
          <p className="font-medium">{formatAddressToString(company?.address)}</p>
        </div>
      </div>
    </Card>
  );
};

