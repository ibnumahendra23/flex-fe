import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ChevronLeft, Edit, ExternalLink } from "lucide-react";
import { LeadDetailActions } from "@/components/leads/components/LeadActions";
import { useGetLead, useGetLeadSummary, useGetLeadRecentActivities, useGetLeadRecentQuotations } from "@/zustand/hooks/useLead";
import { Layout } from "@/components/layout/Layout";
import { formatIsoToDate } from "@/utils/format";
import LeadStatusBadge from "@/components/leads/LeadStatusBadge";
import { LeadTabs } from "@/components/leads/components/LeadTabs";

const LeadDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const getLeadZ = useGetLead(id ?? "");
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

  const handleEdit = () => {
    navigate(`/leads/edit/${id}`);
  };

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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              {lead.name}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
              <span>{lead.email}</span>
              <span>•</span>
              <span>{lead?.created_at && formatIsoToDate(lead?.created_at)}</span>
              <LeadStatusBadge status={lead.status} />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <Button variant="outline" size="sm" onClick={() => navigate('/leads')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Terug naar overzicht
            </Button>
            <Button
              variant="outline"
              onClick={handleRedirectPortal}
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Bekijk klant portaal
            </Button>
            <Button
              onClick={handleEdit}
            >
              <Edit className="h-4 w-4 mr-2" />
              Bewerken
            </Button>
          </div>
        </div>

        <LeadDetailActions />
        <LeadTabs {...props} />
      </Layout>
    );
  };
}


export default LeadDetails;
