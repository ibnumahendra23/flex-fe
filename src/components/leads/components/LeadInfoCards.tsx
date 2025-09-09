
import React from "react";
import { ContactInfo } from "./ContactInfo";
import { LeadDetailsCard } from "./LeadDetails";
import { LeadDetailActivityRes, LeadDetailSummaryRes, LeadDetailWozRes, LeadRes } from "@/zustand/types/leadT";
import { Paginated } from "@/zustand/types/apiT";
import { QuotationRes } from "@/zustand/types/quotationT";

interface LeadInfoCardsProps {
  lead?: LeadRes;
  summary?: LeadDetailSummaryRes;
  quotations?: Paginated<QuotationRes>;
  woz?: LeadDetailWozRes;
  activities?: Paginated<LeadDetailActivityRes>;
}

export const LeadInfoCards: React.FC<LeadInfoCardsProps> = ({ lead }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <ContactInfo lead={lead} />
      <LeadDetailsCard lead={lead} />
    </div>
  );
};
