
import React from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { RequestStatusBadge } from "./RequestStatusBadge";
import { ThumbsUp, ThumbsDown, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { nl } from "date-fns/locale";
import { FeatureRequestReactionType, FeatureRequestRes } from "@/zustand/types/featureRequestT";
import { cn } from "@/utils/format";

interface RequestCardProps {
  request: FeatureRequestRes;
  onReact: (requestId: string, reaction: FeatureRequestReactionType) => void;
  onSelect: (requestId: string) => void;
}

export const RequestCard: React.FC<RequestCardProps> = ({
  request,
  onReact,
  onSelect,
}) => {
  const handleReaction = (event: React.MouseEvent<HTMLButtonElement>, reaction: FeatureRequestReactionType) => {
    event.stopPropagation();
    if (!reaction) return;
    onReact(request.id, reaction);
  };

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => onSelect(request.id)}>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="space-y-1">
          <h3 className="font-semibold text-lg">{request.title}</h3>
          <p className="text-sm text-muted-foreground">
            Ingediend door {request.created_by || "Onbekende gebruiker"} • {formatDistanceToNow(new Date(request.created_at), { addSuffix: true, locale: nl })}
          </p>
        </div>
        <RequestStatusBadge status={request.status} />
      </CardHeader>
      <CardContent className="pt-2">
        <p className="text-sm text-muted-foreground line-clamp-3">{request.description}</p>
      </CardContent>
      <CardFooter className="flex justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              className={cn("h-8 px-2", request.is_like ? "text-blue-600" : "")}
              onClick={(e) => handleReaction(e, "like")}
            >
              <ThumbsUp className="h-4 w-4 mr-1" />
              <span>{request.likes}</span>
            </Button>
          </div>
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              className={cn("h-8 px-2", request.is_dislike ? "text-red-600" : "")}
              onClick={(e) => handleReaction(e, "dislike")}
            >
              <ThumbsDown className="h-4 w-4 mr-1" />
              <span>{request.dislikes}</span>
            </Button>
          </div>
          <div className="flex items-center">
            <MessageSquare className="h-4 w-4 mr-1" />
            <span className="text-sm">{request.comments}</span>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
};
