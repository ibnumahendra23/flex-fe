import { useParams, useNavigate } from "react-router-dom";
import { LeadData } from "@/components/leads/LeadData";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ExternalLink } from "lucide-react";
import { LeadDetailActions } from "@/components/leads/components/LeadActions";
import { useGetLead, useGetLeadDetailMedia, useCreateLeadDetailMedia, useGetLeadDetailNote, useGetLeadDetailWoz, useCreateLeadDetailNote } from "@/zustand/hooks/useLead";
import { Layout } from "@/components/layout/Layout";

const LeadDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const getLeadZ = useGetLead(id ?? "");
  // const getLeadDetailNoteZ = useGetLeadDetailNote(id ?? "");
  // const getLeadDetailWozZ = useGetLeadDetailWoz(id ?? "");
  const createLeadDetailNoteZ = useCreateLeadDetailNote();

  const handleCreateNote = async (content: string) => {
    if (!id) return;
    await createLeadDetailNoteZ.mutateAsync({ lead_id: id, content });
  };

  if (getLeadZ.isError) {
    return (
      <div className="px-[24px] py-6 space-y-6">
        <Button variant="ghost" onClick={() => navigate("/leads")}>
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
    const leadDetailZ = getLeadZ?.data?.result;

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
              onClick={() => navigate(`/portal/dashboard`)}
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Bekijk klant portaal
            </Button>
          </div>

          {/* <LeadDetailActions /> */}
          <LeadData lead={leadDetailZ} />
        </div>
      </Layout>
    );
  };
}


export default LeadDetails;
