import { TabsContent } from "@/components/ui/tabs";
import { CompanyTabContent } from "./CompanyTabContent";
import { TeamsTabContent } from "./TeamsTabContent";
import { EmployeesTabContent } from "./EmployeesTabContent";
import { PermissionsTabContent } from "./PermissionsTabContent";
import { AppointmentsTabContent } from "./AppointmentsTabContent";
import { AccountTabContent } from "./AccountTabContent";
import { AttachmentsTabContent } from "./AttachmentsTabContent";
import { EmailTemplatesTabContent } from "./EmailTemplatesTabContent";
import { SignatureTabContent } from "./SignatureTabContent";
import { SubscriptionTabContent } from "./SubscriptionTabContent";
import { WorkAgreementsTabContent } from "./WorkAgreementsTabContent";
import { IntegrationsTabContent } from "./IntegrationsTabContent";
import { ReputationTabContent } from "./ReputationTabContent";
import { useProfileStore } from "@/zustand/stores/profileStore";
import { RolePermissions } from "@/zustand/types/roleT";

interface Tab {
  value: string;
  label: string;
  component: React.ReactNode;
  allow?: (ctx: RolePermissions) => boolean;
}

export const SettingsTabContent = () => {
  // const { profile } = useProfileStore();

  // const tabs: Tab[] = [
  //   {
  //     value: "company",
  //     label: "Bedrijf",
  //     component: <CompanyTabContent />,
  //   },
  //   {
  //     value: "teams",
  //     label: "Teams",
  //     component: <TeamsTabContent />,
  //     allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
  //   },
  //   {
  //     value: "employees",
  //     label: "Medewerkers",
  //     component: <EmployeesTabContent isInvitation={false} />,
  //     allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
  //   },
  //   {
  //     value: "employees-invitation",
  //     label: "Uitnodigingen",
  //     component: <EmployeesTabContent isInvitation={true} />,
  //     allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,

  //   },
  //   {
  //     value: "permissions",
  //     label: "Permissies",
  //     component: <PermissionsTabContent />,
  //     allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
  //   },
  //   {
  //     value: "appointments",
  //     label: "Afspraken",
  //     component: <AppointmentsTabContent />,
  //     allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
  //   },
  //   {
  //     value: "account",
  //     label: "Account",
  //     component: <AccountTabContent />,
  //     allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
  //   },
  //   {
  //     value: "attachments",
  //     label: "Bijlagen",
  //     component: <AttachmentsTabContent />,
  //     allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
  //   },
  //   {
  //     value: "email",
  //     label: "E-mail templates",
  //     component: <EmailTemplatesTabContent />,
  //     allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
  //   },
  //   {
  //     value: "signature",
  //     label: "E-mail handtekening",
  //     component: <SignatureTabContent />,
  //     allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
  //   },
  //   {
  //     value: "subscription",
  //     label: "Abonnement",
  //     component: <SubscriptionTabContent />,
  //     allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
  //   },
  //   {
  //     value: "workagreements",
  //     label: "Werkovereenkomsten",
  //     component: <WorkAgreementsTabContent />,
  //     allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
  //   },
  //   {
  //     value: "reputation",
  //     label: "Reputatie",
  //     component: <ReputationTabContent />,
  //     allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
  //   },
  //   {
  //     value: "integrations",
  //     label: "Integraties",
  //     component: <IntegrationsTabContent />,
  //     allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
  //   }]

  return (
    <>
      {/* {profile && tabs.map((tab) => {
        const permissions: RolePermissions = {
          has_verified_email: profile.has_verified_email,
          has_payment_method: profile.has_payment_method,
        };

        if (tab.allow && !tab.allow(permissions)) {
          return null;
        }
        return (
          <TabsContent key={tab.value} value={tab.value}>
            {tab.component}
          </TabsContent>
        );
      })} */}

      {/* <TabsContent value="company">
        <CompanyTabContent />
      </TabsContent>
      <TabsContent value="teams">
        <TeamsTabContent />
      </TabsContent>
      <TabsContent value="employees">
        <EmployeesTabContent isInvitation={false} />
      </TabsContent>
      <TabsContent value="employees-invitation">
        <EmployeesTabContent isInvitation={true} />
      </TabsContent>
      <TabsContent value="permissions">
        <PermissionsTabContent />
      </TabsContent>
      <TabsContent value="appointments">
        <AppointmentsTabContent />
      </TabsContent>
      <TabsContent value="account">
        <AccountTabContent />
      </TabsContent>
      <TabsContent value="attachments">
        <AttachmentsTabContent />
      </TabsContent>
      <TabsContent value="email">
        <EmailTemplatesTabContent />
      </TabsContent>
      <TabsContent value="signature">
        <SignatureTabContent />
      </TabsContent>
      <TabsContent value="subscription">
        <SubscriptionTabContent />
      </TabsContent>
      <TabsContent value="workagreements">
        <WorkAgreementsTabContent />
      </TabsContent>
      <TabsContent value="reputation">
        <ReputationTabContent />
      </TabsContent>
      <TabsContent value="integrations">
        <IntegrationsTabContent />
      </TabsContent> */}
    </>
  );
};
