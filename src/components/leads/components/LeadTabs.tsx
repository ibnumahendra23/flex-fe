
import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LeadOverview } from "./LeadOverview";
import { QuotesTab } from "../tabs/QuotesTab";
import { WorkAgreementTab } from "../tabs/WorkAgreementTab";
import { InvoicesTab } from "../tabs/InvoicesTab";
import { ReviewsTab } from "../tabs/ReviewsTab";
import { LeadActivityRes, LeadSummaryRes, LeadWozRes, LeadRes, leadTabMap, LeadTabEnum } from "@/zustand/types/leadT";
import { Paginated } from "@/zustand/types/apiT";
import { QuotationRes } from "@/zustand/types/quotationT";

interface LeadTabsProps {
  lead?: LeadRes;
  summary?: LeadSummaryRes;
  quotations?: Paginated<QuotationRes>;
  woz?: LeadWozRes;
  activities?: Paginated<LeadActivityRes>;
}

export const LeadTabs = (props: LeadTabsProps) => {
  const mappingTab = {
    overview: <LeadOverview {...props} />,
    quotations: <QuotesTab />,
    workAgreements: <WorkAgreementTab />,
    invoices: <InvoicesTab />,
    reviews: <ReviewsTab />,
  } satisfies Partial<Record<LeadTabEnum, JSX.Element>>;

  const tabEntries = Object.entries(mappingTab) as [LeadTabEnum, JSX.Element][];

  return (
    <Tabs defaultValue="overview" className="mt-8">
      <TabsList className="w-full justify-start border-b rounded-none px-0">
        {tabEntries.map(([key]) => (
          <TabsTrigger key={key} value={key} className="rounded-b-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
            {leadTabMap[key].label}
          </TabsTrigger>
        ))}
      </TabsList>

      {tabEntries.map(([key, content]) => (
        <TabsContent key={key} value={key}>
          {content}
        </TabsContent>
      ))}

      {/* <TabsContent value="overview">
        <LeadOverview {...props} />
        </TabsContent>

      <TabsContent value="notes">
        <Note notes={[]} leadId={lead.id} />
      </TabsContent>
      {/* <TabsContent value="quotes">
        <QuotesTab quotes={lead.quotes} leadId={lead.id} />
      </TabsContent>

      <TabsContent value="workorders">
        <WorkAgreementTab leadId={lead.id} />
      </TabsContent>

      <TabsContent value="invoices">
        <InvoicesTab invoices={lead.invoices} leadId={lead.id} />
      </TabsContent>

      <TabsContent value="projects">
        <ProjectsTab leadId={lead.id} />
      </TabsContent>

      <TabsContent value="appointments">
        <AppointmentsTab appointments={lead.appointments} leadId={lead.id} />
      </TabsContent>

    

      <TabsContent value="reviews">
        <ReviewsTab lead={lead} />
      </TabsContent> */}
    </Tabs>
  );
};
