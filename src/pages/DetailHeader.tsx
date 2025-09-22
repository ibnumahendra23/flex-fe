
import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

interface DetailHeaderProps {
  title: string;
  description: string;
  extraButtons?: React.ReactNode;
  redirectBack: string;
}

export const DetailHeader: React.FC<DetailHeaderProps> = ({ title, description, extraButtons, redirectBack }) => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex-1">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          {title}
        </h1>
        <p className="text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
        <Button variant="outline" onClick={() => navigate(redirectBack)}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Terug
        </Button>
        {extraButtons && extraButtons}
      </div>
    </div>
  );
};
