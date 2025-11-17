import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LeadTablePagination } from "@/components/leads/LeadTablePagination";
import { useGetLeadReviews } from "@/zustand/hooks/useLead";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { StarRating } from "@/components/reputation/ui/StarRating";
import { format, parseISO } from "date-fns";
import { nl } from "date-fns/locale";

const formatDate = (value?: string | null) => {
  if (!value) return "-";
  try {
    return format(parseISO(value), "d MMMM yyyy", { locale: nl });
  } catch {
    return value;
  }
};

export const ReviewsTab: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [params, setParams] = useState<ParamGlobal>(defaultParams);

  const leadReviewsZ = useGetLeadReviews(id ?? "", params);
  const reviews = leadReviewsZ.data?.result.data ?? [];
  const meta = leadReviewsZ.data?.result.meta;

  const pagination = useMemo(() => {
    return {
      currentPage: params.page ?? 1,
      totalPages: meta?.last_page ?? 0,
    };
  }, [params.page, meta?.last_page]);

  const handlePageChange = (page: number) => {
    setParams((prev) => ({ ...prev, page }));
  };

  return (
    <div className="space-y-6 py-4">
      <Card>
        {/* <CardHeader>
          <CardTitle>Reviews</CardTitle>
          <CardDescription>Feedback die aan deze lead is gekoppeld.</CardDescription>
        </CardHeader> */}
        <CardContent>
          {leadReviewsZ.isLoading ? (
            <div className="py-6 text-center text-muted-foreground">Reviews laden...</div>
          ) : leadReviewsZ.isError ? (
            <div className="py-6 text-center text-destructive">
              Reviews konden niet worden geladen. Probeer het later opnieuw.
            </div>
          ) : reviews.length === 0 ? (
            <div className="py-6 text-center text-muted-foreground">
              Nog geen reviews voor deze lead.
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="rounded-lg border border-border/70 p-4 shadow-sm"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(review.reviewed_at ?? review.created_at)}
                      </p>
                      {review.invoice?.invoice_number && (
                        <p className="text-xs text-muted-foreground">
                          Factuur {review.invoice.invoice_number}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <StarRating rating={review.stars ?? 0} size="sm" />
                      <span className="text-sm font-medium">
                        {review.stars ? `${review.stars}/5` : "Nog geen score"}
                      </span>
                    </div>
                  </div>
                  {review.review && (
                    <p className="mt-3 text-sm text-muted-foreground whitespace-pre-line">
                      {review.review}
                    </p>
                  )}
                </div>
              ))}

              {pagination.totalPages > 1 && (
                <LeadTablePagination
                  currentPage={pagination.currentPage}
                  totalPages={pagination.totalPages}
                  setCurrentPage={handlePageChange}
                />
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
