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
        <div className="col-span-12 sm:col-span-6">
          <p className="text-muted-foreground">Bedrijf</p>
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
          <p className="text-muted-foreground">Adres</p>
          <p className="font-medium">{formatAddressToString(company?.latest_address)}</p>
        </div>
      </div>
    </Card>
  );
};

