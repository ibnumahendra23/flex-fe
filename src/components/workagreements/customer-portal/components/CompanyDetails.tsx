
import React from "react";
import { MapPin, Mail, Phone, FileText, Building2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { CompanyRes } from "@/zustand/types/companyT";
import { formatAddressToString } from "@/utils/format";

interface CompanyDetailProps {
  company: CompanyRes | null;
}

export const CompanyDetails: React.FC<CompanyDetailProps> = ({ company }) => {
  return (
    <Card className="p-4">
      <h3 className="text-sm font-medium text-gray-500 mb-4 flex items-center gap-2">
        <Building2 className="h-4 w-4" />
        Bedrijfsgegevens
      </h3>
      <div className="space-y-3">
        <p className="font-medium">{company?.name}</p>
        <div className="flex items-start gap-2">
          <MapPin className="h-4 w-4 text-gray-400 mt-1" />
          <span>{formatAddressToString(company?.address)}</span>
        </div>
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-gray-400" />
          <a href={`mailto:${company?.email}`} className="hover:underline">
            {company?.email}
          </a>
        </div>
        <div className="flex items-center gap-2">
          <Phone className="h-4 w-4 text-gray-400" />
          <a href={`tel:${company?.phone}`} className="hover:underline">
            {company?.phone}
          </a>
        </div>
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-gray-400" />
          <span>BTW: {company?.vat_number}</span>
        </div>
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-gray-400" />
          <span>KVK: {company?.kvk_number}</span>
        </div>
        {/* {company.bankName && company.iban && (
          <div className="pt-2 border-t space-y-2">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-gray-400" />
              <span className="font-medium">IBAN: {company.kvk_number}</span>
            </div>
          </div>
        )} */}
      </div>
    </Card>
  );
};
