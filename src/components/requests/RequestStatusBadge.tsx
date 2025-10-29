
import React from "react";
import { Badge } from "@/components/ui/badge";
import { AdminFeatureRequestStatus, mapFeatureRequestStatus } from "@/zustand/types/adminFeatureRequestT";

interface RequestStatusBadgeProps {
  status: AdminFeatureRequestStatus;
}

export const RequestStatusBadge: React.FC<RequestStatusBadgeProps> = ({ status }) => {
  const literalStatus = status as AdminFeatureRequestStatus;
  const config = mapFeatureRequestStatus[literalStatus];

  if (!config) {
    return (
      <Badge variant="outline" className="capitalize">
        {status || "Onbekend"}
      </Badge>
    );
  }

  return (
    <Badge variant={config.variant} className="capitalize">
      {config.label}
    </Badge>
  );
};
