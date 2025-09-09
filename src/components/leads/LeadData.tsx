
import React from "react";
import { LeadOverview } from "./components/LeadOverview";
import { LeadInfoCards } from "./components/LeadInfoCards";
import { LeadTabs } from "./components/LeadTabs";
import { LeadDetailActivityRes, LeadDetailSummaryRes, LeadDetailWozRes, LeadRes } from "@/zustand/types/leadT";
import { Layout } from "../layout/Layout";
import { Paginated } from "@/zustand/types/apiT";
import { QuotationRes } from "@/zustand/types/quotationT";

interface LeadDataProps {
  lead?: LeadRes;
  summary?: LeadDetailSummaryRes;
  quotations?: Paginated<QuotationRes>;
  woz?: LeadDetailWozRes;
  activities?: Paginated<LeadDetailActivityRes>;
}

export const LeadData: React.FC<LeadDataProps> = (props: LeadDataProps) => {
  return (
    <div>
      <LeadOverview {...props} />
      <LeadInfoCards {...props} />
      {/* <LeadTabs lead={lead} /> */}
    </div>
  );
};
