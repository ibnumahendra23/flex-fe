import { Button } from "@/components/ui/button";
import {
  ArrowUp,
  Calendar,
  Coins,
  ImagePlus,
  NotebookPen,
  Users,
} from "lucide-react";

type Action = {
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  tab: string;
  targetId?: string;
};

interface ProjectDetailActionsProps {
  onSelectTab: (tabValue: string) => void;
}

const ACTIONS: Action[] = [
  { label: "Nieuwe notitie", icon: NotebookPen, tab: "overview", targetId: "project-notes-section" },
  { label: "Nieuwe afspraak", icon: Calendar, tab: "appointments" },
  { label: "Kosten koppelen", icon: Coins, tab: "expenses" },
  { label: "Personeel toevoegen", icon: Users, tab: "personnel" },
  { label: "Upload document", icon: ArrowUp, tab: "documents" },
  { label: "Foto uploaden", icon: ImagePlus, tab: "photos" },
];

export const ProjectDetailActions = ({ onSelectTab }: ProjectDetailActionsProps) => {
  const handleAction = (action: Action) => {
    onSelectTab(action.tab);

    if (action.targetId) {
      setTimeout(() => {
        const target = document.getElementById(action.targetId);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 250);
    }
  };

  return (
    <div className="flex flex-wrap gap-2 rounded-lg border bg-background/80 p-4 shadow-sm">
      {ACTIONS.map((action) => {
        const Icon = action.icon;
        return (
          <Button
            key={action.label}
            variant="secondary"
            size="sm"
            className="flex items-center gap-2"
            onClick={() => handleAction(action)}
          >
            <Icon className="h-4 w-4" />
            {action.label}
          </Button>
        );
      })}
    </div>
  );
};
