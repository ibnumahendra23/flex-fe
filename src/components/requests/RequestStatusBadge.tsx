
import React from "react";
import { Badge } from "@/components/ui/badge";
import {
  FeatureRequestStatus,
  FeatureRequestStatusLiteral,
  mapFeatureRequestStatus,
} from "@/zustand/types/featureRequestT";

interface RequestStatusBadgeProps {
  status: FeatureRequestStatus;
}

export const RequestStatusBadge: React.FC<RequestStatusBadgeProps> = ({ status }) => {
  const literalStatus = status as FeatureRequestStatusLiteral;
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
