import { useState } from "react";
import { ParamGlobal } from "@/zustand/types/apiT";
import { useNavigate, useParams } from "react-router-dom";

export const NotesTab: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [params, setParams] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
    lead: id,
  });

  return (
    <div className="space-y-6 py-4">

    </div>
  );
};
