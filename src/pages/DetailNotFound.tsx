import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface DetailNotFound {
  title: string;
  description?: string;
}

const DetailNotFound = ({ title, description }: DetailNotFound) => {
  const navigate = useNavigate();

  return (
    <Layout>
      <div className="px-[24px] py-6">
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
          <div className="space-y-2">
            <h3 className="text-3xl text-medium">{title}</h3>
            <p className="text-sm">{description ?? "Geen beschrijving beschikbaar."}</p>
          </div>
          <Button variant="link" size="icon" onClick={() => navigate(-1)} className="w-fit hover:no-underline">
            <ArrowLeft className="h-4 w-4" />
            Terug
          </Button>
        </div>
      </div>
    </Layout>
  );
};

export default DetailNotFound;
