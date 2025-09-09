
import React from "react";
import { LeadHeader } from "./LeadHeader";
import { LeadStats } from "./LeadStats";
import { ActiveQuotes } from "./ActiveQuotes";
import { RecentActivities } from "./RecentActivities";
import { LeadDetailActions } from "./LeadActions";
import { WozValueCard } from "./WozValueCard";
import { LeadLocationMap } from "./LeadLocationMap";
import { LeadMedia } from "./LeadMedia";
import { LeadDetailActivityRes, LeadDetailSummaryRes, LeadDetailWozRes, LeadRes } from "@/zustand/types/leadT";
import { QuotationRes } from "@/zustand/types/quotationT";
import { Paginated } from "@/zustand/types/apiT";

interface LeadOverviewProps {
  lead?: LeadRes;
  summary?: LeadDetailSummaryRes;
  quotations?: Paginated<QuotationRes>;
  woz?: LeadDetailWozRes;
  activities?: Paginated<LeadDetailActivityRes>;
}

export const LeadOverview: React.FC<LeadOverviewProps> = (props: LeadOverviewProps) => {
  return (
    <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg shadow-sm">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <LeadHeader lead={props.lead} />
        <LeadStats {...props} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        <ActiveQuotes quotations={props.quotations} />
        <RecentActivities activities={props.activities} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        {/* <WozValueCard woz={props.woz} /> */}
        <LeadLocationMap address={props.lead?.address} />
      </div>

      <LeadMedia lead={props.lead} />
      <LeadDetailActions />
    </div>
  );
};

