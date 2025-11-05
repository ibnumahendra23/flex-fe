import React, { useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ReviewsOverviewRes } from "@/zustand/types/overviewT";
import { Star } from "lucide-react";
import { format, parseISO } from "date-fns";
import { nl } from "date-fns/locale";

interface RecentReviewsProps {
  reviews?: ReviewsOverviewRes[];
  isLoading?: boolean;
}

type FlattenedReview = {
  id: string;
  source: string;
  stars: number;
  review: string;
  reviewedAt?: Date;
};

const formatDate = (date?: Date) =>
  date ? format(date, "dd MMM yyyy", { locale: nl }) : "";

export const RecentReviews: React.FC<RecentReviewsProps> = ({
  reviews,
  isLoading,
}) => {
  const flattened = useMemo<FlattenedReview[]>(() => {
    if (!reviews) return [];
    const items: FlattenedReview[] = [];

    reviews.forEach((entry) => {
      entry.reviews?.forEach((review) => {
        const parsedDate = review.reviewed_at ? parseISO(review.reviewed_at) : undefined;
        items.push({
          id: review.review_id,
          source: entry.source,
          stars: review.stars,
          review: review.review,
          reviewedAt: parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : undefined,
        });
      });
    });

    return items
      .sort((a, b) => {
        const timeA = a.reviewedAt ? a.reviewedAt.getTime() : 0;
        const timeB = b.reviewedAt ? b.reviewedAt.getTime() : 0;
        return timeB - timeA;
      })
      .slice(0, 5);
  }, [reviews]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Recente reviews</CardTitle>
        <CardDescription>Laatste klantfeedback per kanaal</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Gegevens laden...</p>
        ) : flattened.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nog geen reviews ontvangen voor deze periode.
          </p>
        ) : (
          flattened.map((item) => (
            <div
              key={item.id}
              className="rounded-md border border-border p-3 text-sm shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{item.source}</span>
                <div className="flex items-center gap-1 text-roof-500">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span>{item.stars.toFixed(1)}</span>
                </div>
              </div>
              {item.review && (
                <p className="mt-2 line-clamp-3 text-muted-foreground">{item.review}</p>
              )}
              <div className="mt-2 text-xs text-muted-foreground">
                {formatDate(item.reviewedAt)}
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
