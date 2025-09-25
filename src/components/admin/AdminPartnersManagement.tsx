import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { AddPartnerDialog } from './partners/AddPartnerDialog';
import { useGetPartners } from '@/zustand/hooks/usePartner';
import { ParamGlobal } from '@/zustand/types/apiT';
import { Skeleton } from '@/components/ui/skeleton';
import { PartnerRes } from '@/zustand/types/partnerT';
import { Layout } from '../layout/Layout';

const statusBadgeClasses: Record<string, string> = {
  active: 'bg-green-100 text-green-700',
  inactive: 'bg-gray-100 text-gray-600',
};

export function AdminPartnersManagement() {
  const params = useMemo<ParamGlobal>(() => ({
    page: 1,
    per_page: 50,
    search: '',
    filters: {},
    sorts: {},
  }), []);

  const partnersQuery = useGetPartners(true, params);
  const partners = partnersQuery.data?.result?.data ?? [];

  const renderStatusBadge = (status: PartnerRes['status']) => {
    const classes = statusBadgeClasses[status] ?? 'bg-gray-100 text-gray-600';
    return (
      <span className={`${classes} px-2 py-1 rounded-full text-xs capitalize`}>
        {status === 'active' ? 'Actief' : 'Inactief'}
      </span>
    );
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Partners Beheer</h2>
          <AddPartnerDialog />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Actieve Partners</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Partner Naam</TableHead>
                  <TableHead>Website</TableHead>
                  <TableHead>Telefoon</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actie</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {partnersQuery.isLoading ? (
                  Array.from({ length: 3 }).map((_, idx) => (
                    <TableRow key={`partner-skeleton-${idx}`}>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                      <TableCell><Skeleton className="h-9 w-32" /></TableCell>
                    </TableRow>
                  ))
                ) : partners.length > 0 ? (
                  partners.map((partner) => (
                    <TableRow key={partner.id}>
                      <TableCell>{partner.name}</TableCell>
                      <TableCell>
                        {partner.website ? (
                          <a href={partner.website} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                            {partner.website}
                          </a>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell>{partner.phone ?? '-'}</TableCell>
                      <TableCell>{renderStatusBadge(partner.status)}</TableCell>
                      <TableCell>
                        <AddPartnerDialog isEdit partner={partner} />
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-6">
                      Momenteel zijn er geen partners geregistreerd.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
