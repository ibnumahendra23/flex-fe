
import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LeadOverview } from "./LeadOverview";
import { AppointmentsTab } from "../tabs/AppointmentsTab";
import { NotesTab } from "../tabs/NotesTab";
import { QuotesTab } from "../tabs/QuotesTab";
import { WorkAgreementTab } from "../tabs/WorkAgreementTab";
import { InvoicesTab } from "../tabs/InvoicesTab";
import { ProjectsTab } from "../tabs/ProjectsTab";
import { ReviewsTab } from "../tabs/ReviewsTab";
import { LeadActivityRes, LeadSummaryRes, LeadWozRes, LeadRes, leadTabMap } from "@/zustand/types/leadT";
import { Paginated } from "@/zustand/types/apiT";
import { QuotationRes } from "@/zustand/types/quotationT";

interface LeadTabsProps {
  lead?: LeadRes;
  summary?: LeadSummaryRes;
  quotations?: Paginated<QuotationRes>;
  woz?: LeadWozRes;
  activities?: Paginated<LeadActivityRes>;
}

interface LeadTabContent {
  overview: JSX.Element;
  quotations: JSX.Element;
  workAgreements: JSX.Element;
  invoices: JSX.Element;
  projects: JSX.Element;
  appointments: JSX.Element;
  notes: JSX.Element;
  reviews: JSX.Element;
}


export const LeadTabs = (props: LeadTabsProps) => {
  const mappingTab: LeadTabContent = {
    overview: <LeadOverview {...props} />,
    quotations: <QuotesTab />,
    workAgreements: <WorkAgreementTab />,
    invoices: <InvoicesTab />,
    // projects: <ProjectsTab leadId={props.lead?.id} />,
    // appointments: <AppointmentsTab appointments={props.lead?.appointments} leadId={props.lead?.id} />,
    // notes: <NotesTab notes={props.lead?.notes} leadId={props.lead?.id} />,
    // reviews: <ReviewsTab lead={props.lead} />
  };

  return (
    <Tabs defaultValue="overview" className="mt-8">
      <TabsList className="w-full justify-start border-b rounded-none px-0">
        {Object.keys(leadTabMap).map((key) => (
          <TabsTrigger key={key} value={key} className="rounded-b-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
            {leadTabMap[key as keyof typeof leadTabMap].label}
          </TabsTrigger>
        ))}
      </TabsList>

      {Object.entries(mappingTab).map(([key, content]) => (
        <TabsContent key={key} value={key}>
          {content}
        </TabsContent>
      ))}

      {/* <TabsContent value="overview">
        <LeadOverview {...props} />
      </TabsContent> */}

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

      <TabsContent value="notes">
        <NotesTab notes={lead.notes} leadId={lead.id} />
      </TabsContent>

      <TabsContent value="reviews">
        <ReviewsTab lead={lead} />
      </TabsContent> */}
    </Tabs>
  );
};
