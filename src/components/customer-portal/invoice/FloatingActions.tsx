import React from "react";
import { CreditCard, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FloatingActionsProps {
  onPay: () => void;
  onRequestRevision: () => void;
  disablePay?: boolean;
  disableRevision?: boolean;
  isPaying?: boolean;
}

export const FloatingActions: React.FC<FloatingActionsProps> = ({
  onPay,
  onRequestRevision,
  disablePay,
  disableRevision,
  isPaying,
}) => {
  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
      <div className="bg-white rounded-lg shadow-lg border px-4 py-3 flex gap-3">
        <Button
          variant="outline"
          onClick={onRequestRevision}
          className="min-w-[160px]"
          disabled={disableRevision}
        >
          <Edit className="w-4 h-4 mr-2" />
          Revisie aanvragen
        </Button>

        <Button
          onClick={onPay}
          className="bg-primary hover:bg-primary/90 text-white min-w-[160px]"
          disabled={disablePay || isPaying}
        >
          <CreditCard className="w-4 h-4 mr-2" />
          {isPaying ? "Verwerken..." : "Nu betalen"}
        </Button>
      </div>
    </div>
  );
};
