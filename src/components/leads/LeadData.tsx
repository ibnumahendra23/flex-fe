
import React from "react";
import { LeadOverview } from "./components/LeadOverview";
import { LeadInfoCards } from "./components/LeadInfoCards";
import { LeadTabs } from "./components/LeadTabs";
import { LeadRes } from "@/zustand/types/leadT";
import { Layout } from "../layout/Layout";

interface LeadDataProps {
  lead: LeadRes;
}

export const LeadData: React.FC<LeadDataProps> = ({ lead }) => {
  return (
    <div>
      <LeadOverview lead={lead} />
      {/* <LeadInfoCards lead={lead} />
      <LeadTabs lead={lead} /> */}
    </div>
  );
};
