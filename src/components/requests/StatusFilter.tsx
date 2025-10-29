import React from "react";
import { cn } from "@/utils/format";
import { AdminFeatureRequestStatus, mapFeatureRequestStatus } from "@/zustand/types/adminFeatureRequestT";

interface StatusFilterProps {
  selectedStatus: AdminFeatureRequestStatus | "all";
  onStatusChange: (status: AdminFeatureRequestStatus | "all") => void;
}

export const StatusFilter: React.FC<StatusFilterProps> = ({
  selectedStatus,
  onStatusChange,
}) => {
  const uniqueStatusOptions = Array.from(
    new Map(
      Object.values(mapFeatureRequestStatus).map((option) => [option.value, option])
    ).values()
  );

  const statuses: Array<{ value: AdminFeatureRequestStatus | "all"; label: string }> = [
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
