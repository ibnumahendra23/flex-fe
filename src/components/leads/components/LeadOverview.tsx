
import React from "react";
import { LeadStats } from "./LeadStats";
import { ActiveQuotes } from "./ActiveQuotes";
import { RecentActivities } from "./RecentActivities";
// import { LeadDetailActions } from "./LeadActions";
// import { WozValueCard } from "./WozValueCard";
import { LeadLocationMap } from "./LeadLocationMap";
import { LeadMedia } from "./LeadMedia";
import { LeadActivityRes, LeadSummaryRes, LeadWozRes, LeadRes } from "@/zustand/types/leadT";
import { QuotationRes } from "@/zustand/types/quotationT";
import { Paginated } from "@/zustand/types/apiT";
import { LeadInfoCards } from "./LeadInfoCards";
import { LeadNote } from "./LeadNote";

interface LeadOverviewProps {
  lead?: LeadRes;
  summary?: LeadSummaryRes;
  quotations?: Paginated<QuotationRes>;
  woz?: LeadWozRes;
  activities?: Paginated<LeadActivityRes>;
}

export const LeadOverview: React.FC<LeadOverviewProps> = (props: LeadOverviewProps) => {
  return (
    <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg shadow-sm space-y-6">
      <LeadStats {...props} />
      <LeadInfoCards {...props} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ActiveQuotes quotations={props.quotations} />
        <RecentActivities activities={props.activities} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* <WozValueCard woz={props.woz} /> */}
        <LeadNote />
        <LeadLocationMap address={props.lead?.address} />
      </div>

      <LeadMedia lead={props.lead} />
    </div>
  );
};

