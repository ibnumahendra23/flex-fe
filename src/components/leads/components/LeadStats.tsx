
import React from "react";
import { Card, CardHeader, CardDescription, CardTitle } from "@/components/ui/card";
import { LeadDetail, QuoteStatus, InvoiceStatus } from "@/types";
import { getLeadStats, formatCurrency } from "@/utils/leadStats";
import { Badge } from "@/components/ui/badge";
import { LeadDetailSummaryRes, LeadRes } from "@/zustand/types/leadT";
import { formatEuro } from "@/utils/format";
import LeadStatusBadge from "../LeadStatusBadge";

interface LeadStatsProps {
  lead?: LeadRes;
  summary?: LeadDetailSummaryRes;
}

export const LeadStats: React.FC<LeadStatsProps> = ({ summary, lead }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
      <Card className="bg-white/50 border-none">
        <CardHeader className="p-4">
          <CardDescription>Totale Waarde</CardDescription>
          <CardTitle className="text-2xl text-primary">
            {formatEuro(summary?.total_value)}
          </CardTitle>
        </CardHeader>
      </Card>
      <Card className="bg-white/50 border-none">
        <CardHeader className="p-4">
          <CardDescription>Betaald</CardDescription>
          <CardTitle className="text-2xl text-emerald-600">
            {formatEuro(summary?.paid)}
          </CardTitle>
        </CardHeader>
      </Card>
      <Card className="bg-white/50 border-none">
        <CardHeader className="p-4">
          <CardDescription>Laatste Offerte</CardDescription>
          <CardTitle className="text-lg">
            <LeadStatusBadge status={'new_lead'} />
          </CardTitle>
        </CardHeader>
      </Card>
      <Card className="bg-white/50 border-none">
        <CardHeader className="p-4">
          <CardDescription>Laatste Factuur</CardDescription>
          <CardTitle className="text-lg">
            <LeadStatusBadge status={'legal_case_ongoing'} />
          </CardTitle>
        </CardHeader>
      </Card>
    </div>
  );
};
