
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FaqRes } from "@/zustand/types/faqT";

interface FAQDetailDialogProps {
  entry: FaqRes | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FAQDetailDialog({ entry, open, onOpenChange }: FAQDetailDialogProps) {
  if (!entry) return null;

  const renderContent = () => {
    switch (entry.type) {
      case 'text':
        return (
          <div className="prose prose-sm max-w-none">
            {entry.answer.split('\n').map((paragraph, i) => (
              <p key={i} className="text-[14px]">{paragraph}</p>
            ))}
          </div>
        );

      case 'image':
        return (
          <div className="space-y-4">
            <div className="prose prose-sm max-w-none ">
              {entry.answer.split('\n').map((paragraph, i) => (
                <p key={i} className="text-[14px]">{paragraph}</p>
              ))}
            </div>
            {entry.url && (
              <div className=" rounded-md overflow-hidden bg-muted w-full flex items-center justify-center">
                <img
                  src={entry.url}
                  alt={entry.question}
                  className="max-h-[400px] max-w-full object-cover"
                />
              </div>
            )}
          </div>
        );

      case 'video':
        return (
          <div className="space-y-4">
            <div className="prose prose-sm max-w-none ">
              {entry.answer.split('\n').map((paragraph, i) => (
                <p key={i} className="text-[14px]">{paragraph}</p>
              ))}
            </div>
            {entry.url && (
              <div className=" rounded-md overflow-hidden w-full aspect-video">
                <iframe
                  src={entry.url}
                  title={entry.question}
                  className="w-full h-full"
                  allowFullScreen
                ></iframe>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          {/* <div className="flex items-center gap-2 ">
              <span className="text-sm text-muted-foreground">
                {entry.question}
              </span>
            </div> */}
          <DialogTitle className="text-[20px]">{entry.question}</DialogTitle>
        </DialogHeader>
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}
