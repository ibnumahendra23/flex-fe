// English annotations
import { useEffect, useMemo } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Package, PercentCircle, PlusCircle, SaveAll } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

import {
  AdminPackageFeatureReq,
  AdminPackageFeatureStatusReq,
  AdminPackageForm,
  AdminPackageRes,
  AdminPackageUpdateReq,
} from '@/zustand/types/adminPackageT';
// import { mapApiToForm, mapFormToUpdate } from '@/utils/packageMap';
import { PackageCard } from './packages/PackageCard';

import { useState } from 'react';
import { defaultParams } from '@/zustand/types/apiT';
import { useGetAdminPackageFeatures, useGetAdminPackages, useUpdateAdminPackageFeatureStatus, useUpdateAdminPackages } from '@/zustand/hooks/useAdminPackage';
import { mapApiToForm, mapFormToUpdate } from '@/utils/packageMap';
import { Layout } from '../layout/Layout';
import Loader from '../ui/loader';
import { FeaturesTable } from './packages/FeaturesTable';


export function AdminPackageManagement() {
  const [paramsPackage, setParamsPackage] = useState(defaultParams);
  const [paramsFeature, setParamsFeature] = useState({ ...defaultParams, per_page: 50 });

  const getAdminPackagesZ = useGetAdminPackages(paramsPackage);
  const getAdminPackageFeaturesZ = useGetAdminPackageFeatures(paramsFeature);

  const updateAdminPackagesZ = useUpdateAdminPackages();
  const updatePackageFeatureStatusZ = useUpdateAdminPackageFeatureStatus();

  // const getAdminPackageFeatureCategoriesZ = useGetAdminPackageFeatureCategories();

  const methods = useForm<AdminPackageForm>();
  const methodsUpdateFeature = useForm<AdminPackageFeatureStatusReq>();

  const packages: AdminPackageRes[] = useMemo(
    () => getAdminPackagesZ?.data?.result?.data ?? [],
    [getAdminPackagesZ?.data?.result?.data]
  );

  const features = useMemo(
    () => getAdminPackageFeaturesZ.data?.result?.data ?? [],
    [getAdminPackageFeaturesZ.data?.result?.data]
  );

  // const featureCategories = useMemo(
  //   () => getAdminPackageFeatureCategoriesZ.data?.result ?? [],
  //   [getAdminPackageFeatureCategoriesZ.data?.result]
  // );

  useEffect(() => {
    // if (packages.length) {
    //   methods.reset(mapApiToForm(packages));
    // } else if (getAdminPackagesZ.isSuccess) {
    //   methods.reset({ packages: [] });
    // }
    if (packages) {
      methods.reset(mapApiToForm(packages));
    }
  }, [getAdminPackagesZ.isSuccess, methods, packages]);

  const handleUpdateAdminPackage = methods.handleSubmit((values) => {
    const data: AdminPackageUpdateReq = mapFormToUpdate(values);
    updateAdminPackagesZ.mutate(data);
  });

  const handleUpdateFeature = (data: AdminPackageFeatureStatusReq) => {
    updatePackageFeatureStatusZ.mutate(data);

  }

  const handleCreateFeature = (data: AdminPackageFeatureReq) => {
    console.log("create feature", data);
  }

  if (getAdminPackagesZ.isLoading) {
    return <Loader show />
  }


  return (
    <Layout>
      {/* <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      </div> */}
      <div className="flex-1">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          Pakketten Beheer
        </h1>
        <p className="text-muted-foreground">
          Beheer en monitor alle partners en hun activiteiten
        </p>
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
          <FormProvider {...methods}>
            <form onSubmit={handleUpdateAdminPackage} className="space-y-6">
              <div className="flex justify-end">
                <Button type="submit" disabled={updateAdminPackagesZ.isPending}>
                  <SaveAll className="mr-2 h-4 w-4" />
                  {updateAdminPackagesZ.isPending ? 'Bezig met opslaan…' : 'Wijzigingen opslaan'}
                </Button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {methods?.getValues('packages')?.map((pkg, idx) => (
                  <PackageCard key={pkg.package_id} pkgIndex={idx} name={pkg.name} />
                ))}
              </div>
            </form>
          </FormProvider>
        </TabsContent>

        <TabsContent value="features" className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <FormProvider {...methodsUpdateFeature}>
                <FeaturesTable
                  packages={packages}
                  features={features}
                  // featureCategories={featureCategories}
                  handleUpdateFeature={handleUpdateFeature}
                  handleCreateFeature={handleCreateFeature}
                />
              </FormProvider>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </Layout>
  );
}
