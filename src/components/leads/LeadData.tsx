
import React from "react";
import { LeadTabs } from "./components/LeadTabs";
import { LeadActivityRes, LeadSummaryRes, LeadWozRes, LeadRes } from "@/zustand/types/leadT";
import { Layout } from "../layout/Layout";
import { Paginated } from "@/zustand/types/apiT";
import { QuotationRes } from "@/zustand/types/quotationT";

interface LeadDataProps {
  lead?: LeadRes;
  summary?: LeadSummaryRes;
  quotations?: Paginated<QuotationRes>;
  woz?: LeadWozRes;
  activities?: Paginated<LeadActivityRes>;
}

export const LeadData: React.FC<LeadDataProps> = (props: LeadDataProps) => {
  return (
    <div>
      <LeadTabs {...props} />
    </div>
  );
};
