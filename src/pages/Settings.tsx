
// import { SettingsLayout } from "@/components/settings/layout/SettingsLayout";
// import { SettingsTabContent } from "@/components/settings/tabs/SettingsTabContent";
import { TabsList, TabsTrigger, Tabs } from "@/components/ui/tabs";
import {
  Building2, Calendar, Users2, User, Paperclip, Mail,
  Pen, CreditCard, Shield, FileText, Webhook, Star,
  CircleUser
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { TabsContent } from "@/components/ui/tabs";
import { useProfileStore } from "@/zustand/stores/profileStore";
import { RolePermissions } from "@/zustand/types/roleT";
import { CompanyTabContent } from "@/components/settings/tabs/CompanyTabContent";
import { TeamsTabContent } from "@/components/settings/tabs/TeamsTabContent";
import { AccountTabContent } from "@/components/settings/tabs/AccountTabContent";
import { AppointmentsTabContent } from "@/components/settings/tabs/AppointmentsTabContent";
import { AttachmentsTabContent } from "@/components/settings/tabs/AttachmentsTabContent";
import { EmailTemplatesTabContent } from "@/components/settings/tabs/EmailTemplatesTabContent";
import { EmployeesTabContent } from "@/components/settings/tabs/EmployeesTabContent";
import { IntegrationsTabContent } from "@/components/settings/tabs/IntegrationsTabContent";
import { PermissionsTabContent } from "@/components/settings/tabs/PermissionsTabContent";
import { ReputationTabContent } from "@/components/settings/tabs/ReputationTabContent";
import { SignatureTabContent } from "@/components/settings/tabs/SignatureTabContent";
import { SubscriptionTabContent } from "@/components/settings/tabs/SubscriptionTabContent";
import { WorkAgreementsTabContent } from "@/components/settings/tabs/WorkAgreementsTabContent";
import { Layout } from "@/components/layout/Layout";
import { AccEnum } from "@/zustand/types/authT";


interface SettingTabsI {
  value: string;
  label: string;
  component: React.ReactNode;
  icon: LucideIcon;
  allow?: (ctx: RolePermissions) => boolean;
}

const Settings = () => {

  const { profile } = useProfileStore();

  const tabs: SettingTabsI[] = [
    {
      value: "company",
      label: "Bedrijf",
      component: <CompanyTabContent />,
      icon: Building2,
      allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany || ctx.acc === AccEnum.EmployeeAdministrator,
    },
    {
      value: "teams",
      label: "Teams",
      component: <TeamsTabContent />,
      icon: Users2,
      allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany || ctx.acc === AccEnum.EmployeeAdministrator,
    },
    {
      value: "employees",
      label: "Medewerkers",
      component: <EmployeesTabContent isInvitation={false} />,
      icon: User,
      allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany || ctx.acc === AccEnum.EmployeeAdministrator,
    },
    {
      value: "employees-invitation",
      label: "Uitnodigingen",
      component: <EmployeesTabContent isInvitation={true} />,
      icon: CircleUser,
      allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany || ctx.acc === AccEnum.EmployeeAdministrator,
    },
    {
      value: "permissions",
      label: "Permissies",
      component: <PermissionsTabContent />,
      icon: Shield,
      allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany || ctx.acc === AccEnum.EmployeeAdministrator,
    },
    {
      value: "appointments",
      label: "Afspraken",
      component: <AppointmentsTabContent />,
      icon: Calendar,
      allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany || ctx.acc === AccEnum.EmployeeAdministrator,
    },
    {
      value: "account",
      label: "Account",
      component: <AccountTabContent />,
      icon: User,
      allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany || ctx.acc === AccEnum.EmployeeAdministrator,
    },
    {
      value: "attachments",
      label: "Bijlagen",
      component: <AttachmentsTabContent />,
      icon: Paperclip,
      allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany || ctx.acc === AccEnum.EmployeeAdministrator,
    },
    {
      value: "email",
      label: "E-mail templates",
      component: <EmailTemplatesTabContent />,
      icon: Mail,
      allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany || ctx.acc === AccEnum.EmployeeAdministrator,
    },
    {
      value: "signature",
      label: "E-mail handtekening",
      component: <SignatureTabContent />,
      icon: Pen,
      allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany || ctx.acc === AccEnum.EmployeeAdministrator,
    },
    {
      value: "subscription",
      label: "Abonnement",
      component: <SubscriptionTabContent />,
      icon: CreditCard,
      allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany,
    },
    {
      value: "workagreements",
      label: "Werkovereenkomsten",
      component: <WorkAgreementsTabContent />,
      icon: FileText,
      allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany || ctx.acc === AccEnum.EmployeeAdministrator,
    },
    {
      value: "reputation",
      label: "Reputatie",
      component: <ReputationTabContent />,
      icon: Star,
      allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany || ctx.acc === AccEnum.EmployeeAdministrator,
    },
    {
      value: "integrations",
      label: "Integraties",
      component: <IntegrationsTabContent />,
      icon: Webhook,
      allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany,
    },
  ];

  const permissions: RolePermissions | null = profile
    ? {
      has_verified_email: profile.has_verified_email,
      has_payment_method: profile.has_payment_method,
      acc: profile.acc,
    }
    : null;

  const visibleTabs = tabs.filter((tab) => {
    if (!tab.allow) return true;
    if (!permissions) return true;
    return tab.allow(permissions);
  });


  return (
    <Layout>
      <Tabs defaultValue={visibleTabs[0]?.value ?? "company"} orientation="vertical" className="flex min-h-full">
        <div className="w-full">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Instellingen</h1>
            <p className="text-muted-foreground">
              Beheer je account- en applicatie-instellingen.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-6 min-h-[calc(100vh-10rem)]">
            <div className="shrink-0">
              <TabsList className="flex flex-col h-auto space-y-1 min-w-[200px] bg-muted p-2 rounded-l-md">
                {visibleTabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <TabsTrigger key={tab.value} value={tab.value} className="w-full justify-start">
                      <Icon className="h-4 w-4 mr-2" />
                      {tab.label}
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </div>
            <div className="flex-1 bg-background ">
              {visibleTabs.map((tab) => (
                <TabsContent key={tab.value} value={tab.value} className="mt-0">
                  {tab.component}
                </TabsContent>
              ))}
            </div>
          </div>
        </div>
      </Tabs>
    </Layout>
  );
};

export default Settings;
