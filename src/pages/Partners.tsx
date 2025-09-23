import React, { useMemo } from "react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Handshake, Users } from "lucide-react";
import { useGetPartners } from "@/zustand/hooks/usePartner";
import { ParamGlobal } from "@/zustand/types/apiT";
import { PartnerRes } from "@/zustand/types/partnerT";
import { Skeleton } from "@/components/ui/skeleton";
import { generateInitialsImage } from "@/utils/initialName";

const Partners = () => {
  const params = useMemo<ParamGlobal>(() => ({
    page: 1,
    per_page: 12,
  }), []);

  const partnersQuery = useGetPartners(false, params);
  const partners = partnersQuery.data?.result?.data ?? [];

  const gradients = [
    {
      card: "group hover:shadow-xl transition-all duration-500 border-2 hover:border-purple-200 hover:-translate-y-1 flex flex-col",
      header: "relative overflow-hidden pb-6 pt-20 px-6",
      overlay: "absolute inset-0 bg-gradient-to-br from-purple-500/10 to-blue-500/10 transform group-hover:scale-105 transition-transform duration-500",
      avatarWrapper: "absolute top-[0.65rem] left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-500 to-blue-500 p-1 rounded-full shadow-md flex items-center justify-center overflow-hidden",
      bullet: "bg-gradient-to-r from-purple-500 to-blue-500",
      button: "bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600",
    },
    {
      card: "group hover:shadow-xl transition-all duration-500 border-2 hover:border-blue-200 hover:-translate-y-1 flex flex-col",
      header: "relative overflow-hidden pb-6 pt-20 px-6",
      overlay: "absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 transform group-hover:scale-105 transition-transform duration-500",
      avatarWrapper: "absolute top-[0.65rem] left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-500 to-cyan-500 p-1 rounded-full shadow-md flex items-center justify-center overflow-hidden",
      bullet: "bg-gradient-to-r from-blue-500 to-cyan-500",
      button: "bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600",
    },
    {
      card: "group hover:shadow-xl transition-all duration-500 border-2 hover:border-green-200 hover:-translate-y-1 flex flex-col",
      header: "relative overflow-hidden pb-6 pt-20 px-6",
      overlay: "absolute inset-0 bg-gradient-to-br from-green-500/10 to-teal-500/10 transform group-hover:scale-105 transition-transform duration-500",
      avatarWrapper: "absolute top-[0.65rem] left-1/2 -translate-x-1/2 bg-gradient-to-r from-green-500 to-teal-500 p-1 rounded-full shadow-md flex items-center justify-center overflow-hidden",
      bullet: "bg-gradient-to-r from-green-500 to-teal-500",
      button: "bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600",
    },
  ];

  const renderPartnerCard = (partner: PartnerRes, index: number) => {
    const gradient = gradients[index % gradients.length];
    const hasLogo = Boolean(partner.url);
    const avatarWrapperClass = `${gradient.avatarWrapper} ${hasLogo ? 'bg-white' : ''}`;

    return (
      <Card key={partner.id} className={gradient.card}>
        <CardHeader className={gradient.header}>
          <div className={gradient.overlay} />
          <div className={avatarWrapperClass}>
            {hasLogo ? (
              <img
                src={partner.url}
                alt={`Logo ${partner.name}`}
                className="h-12 w-12 rounded-full object-cover"
                loading="lazy"
              />
            ) : (
              <img
                src={generateInitialsImage(partner.name)}
                alt={`Initials ${partner.name}`}
                className="h-12 w-12 rounded-full object-cover"
                loading="lazy"
              />
            )}

          </div>
          <CardTitle className="text-xl sm:text-2xl text-center">{partner.name}</CardTitle>
          <CardDescription className="text-center text-base mt-3">
            {partner.description ?? "-"}
          </CardDescription>
        </CardHeader>
        <CardContent className="px-8 pb-8 pt-4 flex-grow flex flex-col">
          <div className="space-y-6 flex-grow">
            {partner.benefits && partner.benefits.length > 0 ? (
              <ul className="space-y-4">
                {partner.benefits.map((benefit) => (
                  <li key={benefit.id} className="flex items-start gap-3">
                    <span className={`h-2 w-2 rounded-full ${gradient.bullet} mt-2 flex-shrink-0`} />
                    <span className="text-base">{benefit.name}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Voordelen worden binnenkort toegevoegd.
              </p>
            )}
          </div>
          <div className="mt-8">
            <Button
              className={`w-full text-lg py-6 ${gradient.button}`}
              asChild={Boolean(partner.website)}
            >
              {partner.website ? (
                <a href={partner.website} target="_blank" rel="noreferrer">
                  Contact opnemen
                </a>
              ) : (
                <span>Contact opnemen</span>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
        <div className="container px-4 sm:px-6 py-12 sm:py-16">
          <div className="max-w-3xl mx-auto text-center mb-10 sm:mb-16">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-6 bg-gradient-to-r from-purple-600 to-blue-500 bg-clip-text text-transparent animate-fade-in">
              Partner Voordelen
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              Ontdek exclusieve voordelen van onze partners speciaal voor jouw dakbedrijf.
              Profiteer van kortingen en speciale aanbiedingen.
            </p>
          </div>

          <div className="grid gap-6 md:gap-10 md:grid-cols-2 lg:grid-cols-3 items-stretch">
            {partnersQuery.isLoading ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <Card key={`partner-skeleton-${idx}`} className="border-2 flex flex-col">
                  <CardHeader className="pb-6 pt-16 px-6">
                    <Skeleton className="h-12 w-12 rounded-full mx-auto mb-4" />
                    <Skeleton className="h-6 w-2/3 mx-auto mb-2" />
                    <Skeleton className="h-4 w-full" />
                  </CardHeader>
                  <CardContent className="px-6 pb-8 pt-2 space-y-4">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-4 w-4/5" />
                    <Skeleton className="h-12 w-full" />
                  </CardContent>
                </Card>
              ))
            ) : partners.length > 0 ? (
              partners.map((partner, index) => renderPartnerCard(partner, index))
            ) : (
              <Card className="md:col-span-2 lg:col-span-3">
                <CardContent className="py-12 text-center text-muted-foreground">
                  Momenteel zijn er geen partners beschikbaar.
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Partners;
