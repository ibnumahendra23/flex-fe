import React, { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RequestStatusBadge } from "./RequestStatusBadge";
import { ThumbsUp, ThumbsDown, MessageSquare } from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { nl } from "date-fns/locale";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  FeatureRequestCommentReq,
  FeatureRequestCommentRes,
  FeatureRequestReactionType,
  FeatureRequestRes,
  FeatureRequestStatus,
  featureRequestStatusOptions,
} from "@/zustand/types/featureRequestT";
import { FormProvider, useForm } from "react-hook-form";
import { cn } from "@/utils/format";

interface RequestDialogProps {
  request?: FeatureRequestRes | null;
  comments: FeatureRequestCommentRes[];
  isOpen: boolean;
  onClose: () => void;
  onReact: (requestId: string, reaction: FeatureRequestReactionType) => void;
  onAddComment: (requestId: string, payload: FeatureRequestCommentReq) => Promise<void> | void;
  onUpdateStatus: (requestId: string, status: FeatureRequestStatus) => Promise<void> | void;
  canUpdateStatus?: boolean;
  isPostingComment?: boolean;
  isUpdatingStatus?: boolean;
  isLoadingComments?: boolean;
}

export const RequestDialog: React.FC<RequestDialogProps> = ({
  request,
  comments,
  isOpen,
  onClose,
  onReact,
  onAddComment,
  onUpdateStatus,
  canUpdateStatus = false,
  isPostingComment = false,
  isUpdatingStatus = false,
  isLoadingComments = false,
}) => {
  const methods = useForm<FeatureRequestCommentReq>({
    defaultValues: {
      comment: "",
    },
  });

  useEffect(() => {
    if (!isOpen) {
      methods.reset({
        comment: "",
      });
    }
  }, [isOpen, methods]);

  if (!request) return null;

  const handleAddComment = methods.handleSubmit(async (values) => {
    await onAddComment(request.id, values);
    methods.reset();
  });

  const handleStatusChange = async (status: FeatureRequestStatus) => {
    await onUpdateStatus(request.id, status);
  };

  const commentCount = comments.length || request.comments;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <DialogTitle className="text-xl">{request.title}</DialogTitle>
            <RequestStatusBadge status={request.status} />
          </div>
          <DialogDescription>
            Ingediend door {request.created_by || "Onbekende gebruiker"} •{" "}
            {formatDistanceToNow(new Date(request.created_at), {
              addSuffix: true,
              locale: nl,
            })}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2">
          <p className="text-sm whitespace-pre-line">{request.description}</p>
        </div>

        <div className="flex items-center justify-between mt-4">
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onReact(request.id, "like")}
            >
              <ThumbsUp className="h-4 w-4 mr-2" />
              <span>{request.likes}</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onReact(request.id, "dislike")}
            >
              <ThumbsDown className="h-4 w-4 mr-2" />
              <span>{request.dislikes}</span>
            </Button>
            <div className="flex items-center px-3 text-sm text-muted-foreground">
              <MessageSquare className="h-4 w-4 mr-2" />
              {commentCount}
            </div>
          </div>

          {canUpdateStatus && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Status:</span>
              <Select
                value={request.status}
                onValueChange={(value) => handleStatusChange(value as FeatureRequestStatus)}
              >
                <SelectTrigger className="w-[160px]" disabled={isUpdatingStatus}>
                  <SelectValue placeholder="Status wijzigen" />
                </SelectTrigger>
                <SelectContent>
                  {featureRequestStatusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <Separator className="my-4" />

        <div className="mt-2">
          <h4 className="text-sm font-medium mb-2">
            Reacties ({commentCount})
          </h4>
          <div className="space-y-4 max-h-[300px] overflow-y-auto">
            {isLoadingComments ? (
              <p className="text-sm text-muted-foreground">Reacties laden...</p>
            ) : comments.length > 0 ? (
              comments.map((comment, index) => {
                const commentLabel = comments.length > 1 ? `Reactie #${index + 1}` : "Reactie";
                return (
                  <div key={comment.id} className="bg-muted p-3 rounded-md">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-sm">{commentLabel}</span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(comment.created_at), "d MMM yyyy HH:mm", {
                          locale: nl,
                        })}
                      </span>
                    </div>
                    <p className="text-sm whitespace-pre-line">{comment.message}</p>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-muted-foreground">
                Nog geen reacties. Wees de eerste!
              </p>
            )}
          </div>
        </div>

        <FormProvider {...methods}>
          <form className="mt-4 space-y-2" onSubmit={handleAddComment}>
            <Textarea
              placeholder="Schrijf een reactie..."
              {...methods.register("comment", { required: "Reactie is verplicht" })}
              className={cn("min-h-[80px]", methods.formState.errors.comment && "border-destructive")}
            />
            {methods.formState.errors.comment && (
              <p className="text-sm text-destructive">{methods.formState.errors.comment.message}</p>
            )}
            <Button type="submit" disabled={isPostingComment}>
              {isPostingComment ? "Reactie plaatsen..." : "Reactie plaatsen"}
            </Button>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
};
