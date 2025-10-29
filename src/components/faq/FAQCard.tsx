
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FaqRes } from "@/zustand/types/faqT";
import { formatIsoToDate } from "@/utils/format";

interface FAQCardProps {
  entry: FaqRes;
  onClick: (entry: FaqRes) => void;
}

export function FAQCard({ entry, onClick }: FAQCardProps) {
  return (
    <Card
      className="hover:shadow-md transition-all cursor-pointer h-full flex flex-col"
      onClick={() => onClick(entry)}
    >
      <CardHeader>
        <CardTitle className="line-clamp-2 text-[20px]">{entry.question}</CardTitle>
        <CardDescription className="line-clamp-3 text-[14px]">
          {entry.answer}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        {entry.type === 'image' && entry.url && (
          <div className="mt-2 rounded-md overflow-hidden bg-muted flex items-center justify-center h-40">
            <img
              src={entry.url}
              alt={entry.question}
              className="max-h-full max-w-full object-cover"
            />
          </div>
        )}
      </CardContent>
      <CardFooter className="text-xs text-muted-foreground">
        <div className="flex justify-between w-full items-center">
          {formatIsoToDate(entry.created_at)}
          <Badge variant="outline" className="capitalize">
            {entry.category?.name}
          </Badge>
        </div>
      </CardFooter>
    </Card>
  );
}
