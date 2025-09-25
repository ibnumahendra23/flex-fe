import { Layout } from "@/components/layout/Layout";
import { KnowledgeBaseManagement as KnowledgeBaseManagementSection } from "@/components/admin/AdminKnowledgeBaseManagement";

export default function KnowledgeBaseManagementPage() {
  return (
    <Layout>
      <div className="px-[24px] py-6 space-y-6">
        <KnowledgeBaseManagementSection />
      </div>
    </Layout>
  );
}
