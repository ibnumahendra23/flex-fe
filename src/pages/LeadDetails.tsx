import { useParams, useNavigate } from "react-router-dom";
import { LeadData } from "@/components/leads/LeadData";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ExternalLink } from "lucide-react";
import { LeadDetailActions } from "@/components/leads/components/LeadActions";
import { useGetLead, useGetLeadMedia, useCreateLeadMedia, useGetLeadNotes, useGetLeadWoz, useCreateLeadNote, useGetLeadSummary, useGetLeadRecentActivities, useGetLeadRecentQuotations } from "@/zustand/hooks/useLead";
import { Layout } from "@/components/layout/Layout";
import { useGetQuotations } from "@/zustand/hooks/useQuotation";
import { useState } from "react";
import { LeadTabEnum } from "@/zustand/types/leadT";

const Leads = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const getLeadZ = useGetLead(id ?? "");
  const [selectedTab, setSelectedTab] = useState("overview");
  // const getLeadWozZ = useGetLeadWoz(id ?? "");
  const getLeadSummaryZ = useGetLeadSummary(id ?? "");
  const getLeadRecentQuotationsZ = useGetLeadRecentQuotations(id ?? "")
  const getLeadRecentActivitiesZ = useGetLeadRecentActivities(id ?? "");

  const handleRedirectPortal = () => {
    navigate(`/portal/${id}`)
  }

  const handleRedirectBack = () => {
    navigate('/leads');
  };

  const handleChangeTab = (selectedTab: LeadTabEnum) => {
    setSelectedTab(selectedTab);
  }

  if (getLeadZ.isError) {
    return (
      <div className="px-[24px] py-6 space-y-6">
        <Button variant="ghost" onClick={handleRedirectBack}>
          <ChevronLeft className="mr-2 h-4 w-4" />
          Terug naar leads
        </Button>
        <div className="flex items-center justify-center h-96">
          <p className="text-muted-foreground">Lead niet gevonden.</p>
        </div>
      </div>
    );
  }

  if (getLeadZ.isSuccess) {
    const lead = getLeadZ?.data?.result;
    const summary = getLeadSummaryZ?.data?.result;
    const quotations = getLeadRecentQuotationsZ?.data?.result;
    const activities = getLeadRecentActivitiesZ?.data?.result;
    // const woz = getLeadWozZ?.data?.result;

    const props = {
      lead,
      summary,
      quotations,
      activities,
      // woz
    };

    return (
      <Layout>
        <div className="px-[24px] py-6 space-y-6">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => navigate("/leads")}>
              <ChevronLeft className="mr-2 h-4 w-4" />
              Terug naar leads
            </Button>
            <Button
              variant="outline"
              onClick={handleRedirectPortal}
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Bekijk klant portaal
            </Button>
          </div>

          <LeadDetailActions />
          <LeadData {...props} />
        </div>
      </Layout>
    );
  };
}


export default Leads;
