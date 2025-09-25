
import { Layout } from "@/components/layout/Layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminHeader } from "@/components/admin/AdminHeader";
import {
  BarChart3,
  Book,
  CreditCard,
  Handshake,
  HeadphonesIcon,
  MessageSquare,
  Package,
  Users,
} from "lucide-react";
import { AdminPackageManagement } from "@/components/admin/AdminPackageManagement";
import { AdminPartnersManagement } from "@/components/admin/AdminPartnersManagement";
import { AdminMembersManagement } from "@/components/admin/AdminMembersManagement";
import { AdminSupportManagement } from "@/components/admin/AdminSupportManagement";
import { AdminSubscriptionOverview } from "@/components/admin/AdminSubscriptionOverview";
import { AdminCommunityManagement } from "@/components/admin/AdminCommunityManagement";
import { AdminKnowledgeBaseManagement } from "@/components/admin/AdminKnowledgeBaseManagement";
import AdminOverview from "@/components/admin/AdminOverview";


export default function AdminDashboard() {
  return (
    <Layout>
      <div className="px-[24px] py-6 space-y-6">
        <AdminHeader
          title="Admin Dashboard"
          description="Overzicht van alle belangrijke statistieken en gegevens."
        />

        <div className="flex mt-6 min-h-[calc(100vh-10rem)]">
          <Tabs defaultValue="overview" orientation="vertical" className="flex min-h-full w-full">
            <div className="shrink-0">
              <TabsList className="flex flex-col h-auto space-y-1 min-w-[200px] bg-muted p-2 rounded-l-md">
                <TabsTrigger value="overview" className="w-full justify-start">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Overzicht
                </TabsTrigger>
                <TabsTrigger value="members" className="w-full justify-start">
                  <Users className="h-4 w-4 mr-2" />
                  Leden
                </TabsTrigger>
                <TabsTrigger value="subscriptions" className="w-full justify-start">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Abonnementen
                </TabsTrigger>
                <TabsTrigger value="packages" className="w-full justify-start">
                  <Package className="h-4 w-4 mr-2" />
                  Pakketten
                </TabsTrigger>
                <TabsTrigger value="knowledge-base" className="w-full justify-start">
                  <Book className="h-4 w-4 mr-2" />
                  Kennisbank
                </TabsTrigger>
                <TabsTrigger value="partners" className="w-full justify-start">
                  <Handshake className="h-4 w-4 mr-2" />
                  Partners
                </TabsTrigger>
                <TabsTrigger value="community" className="w-full justify-start">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Community
                </TabsTrigger>
                <TabsTrigger value="support" className="w-full justify-start">
                  <HeadphonesIcon className="h-4 w-4 mr-2" />
                  Support
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 border-l bg-background ml-4 pl-6 w-full">
              <TabsContent value="overview" className="mt-0 w-full">
                <AdminOverview />
              </TabsContent>

              <TabsContent value="members" className="mt-0 w-full">
                <AdminMembersManagement />
              </TabsContent>

              <TabsContent value="subscriptions" className="mt-0 w-full">
                <AdminSubscriptionOverview />
              </TabsContent>

              <TabsContent value="packages" className="mt-0 w-full">
                <AdminPackageManagement />
              </TabsContent>

              <TabsContent value="knowledge-base" className="mt-0 w-full">
                <AdminKnowledgeBaseManagement />
              </TabsContent>

              <TabsContent value="partners" className="mt-0 w-full">
                <AdminPartnersManagement />
              </TabsContent>

              <TabsContent value="community" className="mt-0 w-full">
                <AdminCommunityManagement />
              </TabsContent>

              <TabsContent value="support" className="mt-0 w-full">
                <AdminSupportManagement />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
