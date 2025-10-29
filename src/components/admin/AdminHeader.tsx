import { PlusCircle } from "lucide-react";
import { Button } from "../ui/button";

interface AdminHeaderProps {
  title: string;
  description?: string;
  onCreate?: () => void;
}
export function AdminHeader({
  title,
  description,
  onCreate,
}: AdminHeaderProps) {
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
      {onCreate &&
        <Button onClick={onCreate}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Nieuwe Factuur
        </Button>
      }
    </div>
  );
}