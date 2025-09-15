import { CustomerInfoCard } from "./customer/CustomerInfoCard";
// import { QuoteDatesInfo } from "./details/QuoteInfo";
import { QuotationRes } from "@/zustand/types/quotationT";

interface QuoteDetailsProps {
  quote: QuotationRes;
}

export const QuoteDetails = ({ quote }: QuoteDetailsProps) => {
  return (
    <div className="space-y-6">
      {/* <QuoteDatesInfo quote={quote} /> */}
      <CustomerInfoCard quote={quote} />
    </div>
  );
};
