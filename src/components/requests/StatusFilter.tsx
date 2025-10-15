import React from "react";
import { cn } from "@/utils/format";
import { FeatureRequestStatus, featureRequestStatusOptions } from "@/zustand/types/featureRequestT";

interface StatusFilterProps {
  selectedStatus: FeatureRequestStatus | "all";
  onStatusChange: (status: FeatureRequestStatus | "all") => void;
}

export const StatusFilter: React.FC<StatusFilterProps> = ({
  selectedStatus,
  onStatusChange,
}) => {
  const uniqueStatusOptions = Array.from(
    new Map(
      featureRequestStatusOptions.map((option) => [option.value, option])
    ).values()
  );

  const statuses: Array<{ value: FeatureRequestStatus | "all"; label: string }> = [
    { value: "all", label: "Alle requests" },
    ...uniqueStatusOptions,
  ];

  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {statuses.map((status) => (
        <button
          key={status.value}
          onClick={() => onStatusChange(status.value)}
          className={cn(
            "px-3 py-1 text-sm rounded-full transition-colors",
            selectedStatus === status.value
              ? "bg-primary text-primary-foreground font-medium"
              : "bg-muted hover:bg-muted/80 text-foreground"
          )}
        >
          {status.label}
        </button>
      ))}
    </div>
  );
};
