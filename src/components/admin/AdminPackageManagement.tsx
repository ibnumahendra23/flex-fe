// English annotations
import { useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Package, PercentCircle, PlusCircle, SaveAll } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

import {
  AdminPackageForm,
  AdminPackageRes,
  AdminPackageUpdateReq,
} from '@/zustand/types/adminPackageT';
// import { mapApiToForm, mapFormToUpdate } from '@/utils/packageMap';
import { PackageCard } from './packages/PackageCard';

import { useState } from 'react';
import { defaultParams } from '@/zustand/types/apiT';
import { useGetAdminPackageFeatures, useGetAdminPackages, useUpdateAdminPackages } from '@/zustand/hooks/useAdminPackage';
import { mapApiToForm, mapFormToUpdate } from '@/utils/packageMap';
import { Layout } from '../layout/Layout';
import Loader from '../ui/loader';
import { FeaturesTable } from './packages/FeaturesTable';


export function AdminPackageManagement() {
  // params paging/filter kalau dibutuhkan oleh hook-mu
  const [params] = useState(defaultParams);

  // get data via zustand hook
  const getPackagesZ = useGetAdminPackages(params);
  const getAdminPackageFeaturesZ = useGetAdminPackageFeatures(params);

  const updatePackagesZ = useUpdateAdminPackages();

  const methods = useForm<AdminPackageForm>({
    defaultValues: { packages: [] },
    mode: 'onChange',
  });

  useEffect(() => {
    const packages: AdminPackageRes[] = getPackagesZ?.data?.result?.data ?? [];
    if (packages.length) {
      methods.reset(mapApiToForm(packages));
    } else if (getPackagesZ.isSuccess) {
      methods.reset({ packages: [] });
    }
  }, [getPackagesZ.data, getPackagesZ.isSuccess, methods]);

  const onSubmit = methods.handleSubmit((values) => {
    const data: AdminPackageUpdateReq = mapFormToUpdate(values);
    updatePackagesZ.mutate(data);
  });

  const onFeatureToggle = (featureId: string, packageType: 'starter' | 'professional' | 'enterprise') => {
  }

  const onAddFeature = () => {
  }

  if (getPackagesZ.isLoading) {
    return <Loader show />
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit} className="space-y-6">
        <Layout>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                Pakketten Beheer
              </h1>
              <p className="text-muted-foreground">
                Beheer en monitor alle partners en hun activiteiten
              </p>
            </div>
            <Button type="submit" disabled={updatePackagesZ.isPending}>
              <SaveAll className="mr-2 h-4 w-4" />
              {updatePackagesZ.isPending ? 'Bezig met opslaan…' : 'Wijzigingen opslaan'}
            </Button>
          </div>
          <Tabs defaultValue="pricing" className="space-y-6">
            <TabsList className="bg-muted/50 p-1">
              <TabsTrigger value="pricing" className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                Prijzen
              </TabsTrigger>
              <TabsTrigger value="features" className="flex items-center gap-2">
                <PercentCircle className="h-4 w-4" />
                Features
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pricing" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {methods.getValues('packages').map((pkg, idx) => (
                  <PackageCard key={pkg.package_id} pkgIndex={idx} name={pkg.name} />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="features" className="space-y-6">
              <Card>
                <CardContent className="p-6">
                  {/* <div className="text-muted-foreground">Nog niet beschikbaar</div> */}
                  <FeaturesTable
                    features={getAdminPackageFeaturesZ.data?.result?.data ?? []}
                    onFeatureToggle={onFeatureToggle}
                    onAddFeature={onAddFeature} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </Layout>
      </form>
    </FormProvider>
  );
}
