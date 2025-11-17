
import { useMemo } from "react";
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
import { usePermission } from "@/hooks/usePermission";


interface SettingTabsI {
  value: string;
  label: string;
  component: React.ReactNode;
  icon: LucideIcon;
  metaGuard?: (ctx: RolePermissions) => boolean;
  permission?: string;
}

const Settings = () => {
  const { profile } = useProfileStore();
  const { can, loading: permissionsLoading } = usePermission();

  const tabs: SettingTabsI[] = useMemo(() => [
    {
      value: "company",
      label: "Bedrijf",
      component: <CompanyTabContent />,
      icon: Building2,
      metaGuard: (ctx) =>
        (ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany) ||
        ctx.acc === AccEnum.EmployeeAdministrator,
      permission: "settings.company",
    },
    {
      value: "teams",
      label: "Teams",
      component: <TeamsTabContent />,
      icon: Users2,
      metaGuard: (ctx) =>
        (ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany) ||
        ctx.acc === AccEnum.EmployeeAdministrator,
      permission: "settings.team",
    },
    {
      value: "employees",
      label: "Medewerkers",
      component: <EmployeesTabContent isInvitation={false} />,
      icon: User,
      metaGuard: (ctx) =>
        (ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany) ||
        ctx.acc === AccEnum.EmployeeAdministrator,
      permission: "settings.user_overview",
    },
    {
      value: "employees-invitation",
      label: "Uitnodigingen",
      component: <EmployeesTabContent isInvitation={true} />,
      icon: CircleUser,
      metaGuard: (ctx) =>
        (ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany) ||
        ctx.acc === AccEnum.EmployeeAdministrator,
      permission: "settings.user_invitation_overview",
    },
    {
      value: "permissions",
      label: "Permissies",
      component: <PermissionsTabContent />,
      icon: Shield,
      metaGuard: (ctx) =>
        (ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany) ||
        ctx.acc === AccEnum.EmployeeAdministrator,
      permission: "settings.role",
    },
    {
      value: "appointments",
      label: "Afspraken",
      component: <AppointmentsTabContent />,
      icon: Calendar,
      metaGuard: (ctx) =>
        (ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany) ||
        ctx.acc === AccEnum.EmployeeAdministrator,
      permission: "settings.agenda",
    },
    {
      value: "account",
      label: "Account",
      component: <AccountTabContent />,
      icon: User,
      metaGuard: (ctx) =>
        (ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany) ||
        ctx.acc === AccEnum.EmployeeAdministrator,
      permission: "settings.account",
    },
    {
      value: "attachments",
      label: "Bijlagen",
      component: <AttachmentsTabContent />,
      icon: Paperclip,
      metaGuard: (ctx) =>
        (ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany) ||
        ctx.acc === AccEnum.EmployeeAdministrator,
      permission: "settings.standard_attachment",
    },
    {
      value: "email",
      label: "E-mail templates",
      component: <EmailTemplatesTabContent />,
      icon: Mail,
      metaGuard: (ctx) =>
        (ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany) ||
        ctx.acc === AccEnum.EmployeeAdministrator,
      permission: "settings.email_template",
    },
    {
      value: "signature",
      label: "E-mail handtekening",
      component: <SignatureTabContent />,
      icon: Pen,
      metaGuard: (ctx) =>
        (ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany) ||
        ctx.acc === AccEnum.EmployeeAdministrator,
      permission: "settings.signature",
    },
    {
      value: "subscription",
      label: "Abonnement",
      component: <SubscriptionTabContent />,
      icon: CreditCard,
      metaGuard: (ctx) => ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany,
      permission: "settings.subscription",
    },
    {
      value: "workagreements",
      label: "Werkovereenkomsten",
      component: <WorkAgreementsTabContent />,
      icon: FileText,
      metaGuard: (ctx) =>
        (ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany) ||
        ctx.acc === AccEnum.EmployeeAdministrator,
      permission: "settings.employee_agreement",
    },
    {
      value: "reputation",
      label: "Reputatie",
      component: <ReputationTabContent />,
      icon: Star,
      metaGuard: (ctx) =>
        (ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany) ||
        ctx.acc === AccEnum.EmployeeAdministrator,
      permission: "settings.reputation_management",
    },
    {
      value: "integrations",
      label: "Integraties",
      component: <IntegrationsTabContent />,
      icon: Webhook,
      metaGuard: (ctx) => ctx.has_verified_email && ctx.has_payment_method && ctx.acc === AccEnum.CompanyUserWithCompany,
      permission: "settings.webhooks",
    },
  ], []);

  const metaPermissions: RolePermissions | null = useMemo(() => profile
    ? {
      has_verified_email: profile.has_verified_email,
      has_payment_method: profile.has_payment_method,
      acc: profile.acc,
    }
    : null, [profile]);

  const visibleTabs = useMemo(() => {
    if (permissionsLoading) return [];
    const hasBaseMeta =
      Boolean(metaPermissions?.has_verified_email) && Boolean(metaPermissions?.has_payment_method);

    return tabs.filter((tab) => {
      const hasPermission = tab.permission ? can(tab.permission) : true;
      if (!hasPermission) return false;

      if (!hasBaseMeta) {
        return tab.value === "company" || tab.value === "account";
      }

      if (tab.metaGuard) {
        if (!metaPermissions) return false;
        return tab.metaGuard(metaPermissions);
      }
      return true;
    });
  }, [permissionsLoading, tabs, can, metaPermissions]);

  const defaultTabValue = visibleTabs[0]?.value ?? "company";

  const requiresMetaProfile = tabs.some((tab) => !tab.permission && tab.metaGuard);

  if (permissionsLoading || (!metaPermissions && requiresMetaProfile)) {
    return (
      <Layout>
        <div className="flex min-h-[200px] items-center justify-center text-muted-foreground">
          Instellingen worden geladen...
        </div>
      </Layout>
    );
  }

  if (!visibleTabs.length) {
    return (
      <Layout>
        <div className="flex min-h-[200px] items-center justify-center text-muted-foreground">
          Je hebt geen toegang tot de instellingen.
        </div>
      </Layout>
    );
  }


  return (
    <Layout>
      <Tabs defaultValue={defaultTabValue} orientation="vertical" className="flex min-h-full">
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
