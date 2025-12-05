
import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertCircle, FileText, Handshake, Receipt, Sparkles } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { CustomerPortalLayout } from "@/components/customer-portal/layout/CustomerPortalLayout";
import { useCustomerPortalAnalytics } from "@/zustand/hooks/useCustomerPortal";
import { formatEuro } from "@/utils/format";
import { useCompanyStore } from "@/zustand/stores/companyStore";
import { useLeadStore } from "@/zustand/stores/leadStore";

type MetricTileProps = {
  title: string;
  icon: JSX.Element;
  gradient: string;
  link: string;
  stats: {
    total: number;
    accepted: number;
    rejected: number;
    revised?: number;
    paid?: number;
    paid_amount?: number;
    total_amount: number;
    signed?: number;
  };
  cta: string;
};

const MetricTile = ({ title, icon, gradient, link, stats, cta }: MetricTileProps) => {
  return (
    <Card className={`relative overflow-hidden border-0 shadow-sm bg-gradient-to-br ${gradient}`}>
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_20%_20%,white,transparent_35%)]" />
      <CardHeader className="relative">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
              {icon}
            </span>
            {title}
          </CardTitle>
          <Badge variant="secondary" className="bg-white/80 text-gray-700">
            totaal {stats.total}
          </Badge>
        </div>
        <p className="text-sm text-gray-600">Snel inzicht in status en bedragen</p>
      </CardHeader>
      <CardContent className="relative space-y-4">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg bg-white/80 px-3 py-2 shadow-sm border border-white/60">
            <p className="text-xs text-gray-500">Geaccepteerd</p>
            <p className="text-base font-semibold text-emerald-600">{stats.accepted}</p>
          </div>
          <div className="rounded-lg bg-white/80 px-3 py-2 shadow-sm border border-white/60">
            <p className="text-xs text-gray-500">Afgewezen</p>
            <p className="text-base font-semibold text-rose-600">{stats.rejected}</p>
          </div>
          {typeof stats.revised === "number" && (
            <div className="rounded-lg bg-white/80 px-3 py-2 shadow-sm border border-white/60">
              <p className="text-xs text-gray-500">Revisies</p>
              <p className="text-base font-semibold text-amber-600">{stats.revised}</p>
            </div>
          )}
          {typeof stats.signed === "number" && (
            <div className="rounded-lg bg-white/80 px-3 py-2 shadow-sm border border-white/60">
              <p className="text-xs text-gray-500">Ondertekend</p>
              <p className="text-base font-semibold text-primary">{stats.signed}</p>
            </div>
          )}
          {typeof stats.paid === "number" && (
            <div className="rounded-lg bg-white/80 px-3 py-2 shadow-sm border border-white/60">
              <p className="text-xs text-gray-500">Betaald</p>
              <p className="text-base font-semibold text-primary">{stats.paid}</p>
            </div>
          )}
          {typeof stats.paid_amount === "number" && (
            <div className="rounded-lg bg-white/80 px-3 py-2 shadow-sm border border-white/60">
              <p className="text-xs text-gray-500">Betaald bedrag</p>
              <p className="text-base font-semibold text-primary">{formatEuro(stats.paid_amount)}</p>
            </div>
          )}
        </div>
        <Separator className="bg-white/70" />
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">Totaal bedrag</p>
            <p className="text-xl font-semibold text-gray-900">{formatEuro(stats.total_amount)}</p>
          </div>
          <Button variant="secondary" className="bg-white text-primary shadow-sm hover:bg-white/90" asChild>
            <Link to={link}>{cta}</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

const CustomerPortal = () => {
  const { id } = useParams<{ id: string }>();
  const companyStore = useCompanyStore(s => s.company);
  const leadStore = useLeadStore(s => s.lead);
  const { data, isLoading, isError } = useCustomerPortalAnalytics(id || "");

  const metrics = useMemo(() => data?.result, [data]);

  return (
    <div>
      {!id && (
        <Card className="border-dashed border-primary/30 bg-primary/5">
          <CardContent className="py-6 text-center text-sm text-gray-700">
            Lead ID ontbreekt in de url. Controleer de link die u heeft ontvangen.
          </CardContent>
        </Card>
      )}

      {id && (
        <div className="space-y-8">
          <Card className="border-0 shadow-sm bg-gradient-to-r from-primary/15 via-primary/10 to-primary/5">
            <CardContent className="py-6 md:py-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-medium text-primary shadow-sm">
                  <Sparkles className="h-4 w-4" />
                  Actueel klantoverzicht
                </div>
                <h2 className="text-2xl font-semibold text-gray-900">
                  Welkom terug! Krijg direct inzicht in uw documenten.
                </h2>
                <p className="text-sm text-gray-600 max-w-2xl">
                  Volg de status van offertes, werkovereenkomsten en facturen. Elk awaaawblok leidt u naar
                  de details per categorie.
                </p>
              </div>
              <Badge variant="secondary" className="bg-white text-gray-700 shadow-sm">
                Klantnummer: {id}
              </Badge>
            </CardContent>
          </Card>

          {isLoading && (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((key) => (
                <Card key={key} className="shadow-sm">
                  <CardContent className="space-y-4 py-6">
                    <Skeleton className="h-10 w-40" />
                    <div className="grid grid-cols-2 gap-3">
                      <Skeleton className="h-16" />
                      <Skeleton className="h-16" />
                      <Skeleton className="h-16" />
                      <Skeleton className="h-16" />
                    </div>
                    <Skeleton className="h-8 w-32" />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {isError && (
            <Card className="border border-red-200 bg-red-50">
              <CardContent className="py-5 flex items-center gap-3 text-sm text-red-700">
                <AlertCircle className="h-4 w-4" />
                We kunnen de analytics momenteel niet laden. Probeer het later opnieuw.
              </CardContent>
            </Card>
          )}

          {metrics && (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              <MetricTile
                title="Offertes"
                icon={<FileText className="h-5 w-5" />}
                gradient="from-amber-100 via-orange-50 to-white"
                link={`/portal/${id}/quotes`}
                cta="Bekijk offertes"
                stats={{
                  total: metrics.quotations.total,
                  accepted: metrics.quotations.accepted,
                  rejected: metrics.quotations.rejected,
                  revised: metrics.quotations.revised,
                  total_amount: metrics.quotations.total_amount,
                }}
              />
              <MetricTile
                title="Werkovereenkomsten"
                icon={<Handshake className="h-5 w-5" />}
                gradient="from-emerald-100 via-green-50 to-white"
                link={`/portal/${id}/work-agreements`}
                cta="Bekijk werkafspraken"
                stats={{
                  total: metrics.work_agreements.total,
                  accepted: metrics.work_agreements.accepted,
                  rejected: metrics.work_agreements.rejected,
                  signed: metrics.work_agreements.signed,
                  total_amount: metrics.work_agreements.total_amount,
                }}
              />
              <MetricTile
                title="Facturen"
                icon={<Receipt className="h-5 w-5" />}
                gradient="from-indigo-100 via-sky-50 to-white"
                link={`/portal/${id}/invoices`}
                cta="Bekijk facturen"
                stats={{
                  total: metrics.invoices.total,
                  accepted: metrics.invoices.accepted,
                  rejected: metrics.invoices.rejected,
                  paid: metrics.invoices.paid,
                  paid_amount: metrics.invoices.paid_amount,
                  total_amount: metrics.invoices.total_amount,
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CustomerPortal;
