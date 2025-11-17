
import React from "react";
import { FileText, Calendar, IdCardIcon } from "lucide-react";
import { LeadRes } from "@/zustand/types/leadT";
import { formatIsoToDate } from "@/utils/format";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface LeadDetailsProps {
  lead?: LeadRes;
}

export const LeadDetailsCard: React.FC<LeadDetailsProps> = ({ lead }) => {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <IdCardIcon className="h-5 w-5 text-primary" />
          Details
        </CardTitle>
      </CardHeader>
      <CardContent>
      <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center min-w-10 w-10 h-10 rounded-full bg-primary/10">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Bron</p>
              <p className="font-medium">{lead?.source}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center min-w-10 w-10 h-10 rounded-full bg-primary/10">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Aangemaakt op</p>
              <p className="font-medium">{formatIsoToDate(lead?.created_at)}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center min-w-10 w-10 h-10 rounded-full bg-primary/10">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Laatste update</p>
              <p className="font-medium">{formatIsoToDate(lead?.updated_at)}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
