import { useEffect, useMemo, useRef, useState } from "react";
import { PackageTypeEnum, PackageTypeT } from "@/types/package";
import { ApiError, defaultParams } from "@/zustand/types/apiT";
import { useGetMyPackages, useUpdateMyPackage } from "@/zustand/hooks/useSetting";
import { PackageItemRes, PackageRes } from "@/zustand/types/stripeT";
import successHandler from "@/utils/successHandler";
import errorHandler from "@/utils/errorHandler";
import { AxiosError } from "axios";
import { formatEuro } from "@/utils/format";
import { CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "@/utils/format";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useProfileStore } from "@/zustand/stores/profileStore";
import { appendIfExists } from "@/utils/dataTransform";

type PackageItemWithStatus = PackageItemRes & { is_active?: boolean };

const intervalLabelMap: Record<PackageItemRes["interval"], string> = {
  month: "month",
  year: "year",
};

const formatPrice = (amount: number) => formatEuro(amount / 100);

export const SubscriptionSettings = () => {
  const { profile } = useProfileStore();
  const [packageType, setPackageType] = useState<PackageTypeT>(PackageTypeEnum.MONTHLY);
  const [activePackageItemId, setActivePackageItemId] = useState<string | null>(null);

  const packageParams = useMemo(() => ({ ...defaultParams, per_page: 50 }), []);
  const getMyPackagesZ = useGetMyPackages(packageParams);
  const updateMyPackageZ = useUpdateMyPackage();

  const packages = useMemo(
    () => getMyPackagesZ.data?.result?.data ?? [],
    [getMyPackagesZ.data?.result?.data]
  );
  const selectedInterval: PackageItemRes["interval"] =
    packageType === PackageTypeEnum.MONTHLY ? "month" : "year";

  const packageOptions = useMemo(() => {
    return packages
      .map((pkg) => {
        const match = pkg.items.find(
          (item): item is PackageItemWithStatus => item.interval === selectedInterval
        );
        if (!match) return null;
        return { pkg, item: match };
      })
      .filter((entry): entry is { pkg: PackageRes; item: PackageItemWithStatus } => Boolean(entry));
  }, [packages, selectedInterval]);

  // const initializedRef = useRef(false);

  // useEffect(() => {
  //   const activeItem = packages
  //     .flatMap((pkg) => pkg.items as PackageItemWithStatus[])
  //     .find((item) => item.is_active);

  //   if (!initializedRef.current && activeItem) {
  //     setActivePackageItemId(activeItem.id);
  //     setPackageType(
  //       activeItem.interval === "year" ? PackageTypeEnum.YEARLY : PackageTypeEnum.MONTHLY
  //     );
  //     initializedRef.current = true;
  //   }
  // }, [packages]);

  useEffect(() => {
    if (profile?.subscription) {
      const currentItem = packages
        .flatMap((pkg) => pkg.items as PackageItemWithStatus[])
        .find((item) => item.stripe_price_id === profile.subscription?.stripe_price);

      if (currentItem) {
        setActivePackageItemId(currentItem.id);
        setPackageType(
          currentItem.interval === "year" ? PackageTypeEnum.YEARLY : PackageTypeEnum.MONTHLY
        );
      }
    }
  }, [profile, packages]);

  const handleSelectPackage = async (packageItemId: string) => {
    if (updateMyPackageZ.isPending) return;

    try {
      const formData = new FormData();
      appendIfExists(formData, "_method", "PUT");
      appendIfExists(formData, "package_item_id", packageItemId);
      const response = await updateMyPackageZ.mutateAsync(formData);
      successHandler(response?.message ?? "Pakket succesvol bijgewerkt.");
      setActivePackageItemId(packageItemId);
      await getMyPackagesZ.refetch();
    } catch (error) {
      errorHandler(error as AxiosError<ApiError>);
    }
  };

  const isLoading = getMyPackagesZ.isLoading;
  const isError = getMyPackagesZ.isError;
  const isUpdating = updateMyPackageZ.isPending;

  const toggleLabel = packageType === PackageTypeEnum.MONTHLY ? "Maandelijks" : "Jaarlijks";

  return (
    <section className="container mx-auto px-4 space-y-4">
      {/* <div className="mx-auto mb-12 max-w-2xl text-center space-y-3">
          <span className="font-semibold uppercase tracking-wider text-primary">Pricing</span>
          <h2 className="text-3xl font-bold md:text-4xl">Kies het beste pakket voor jouw team</h2>
          <p className="text-sm md:text-base">
            Flexibele pakketten met transparante prijzen. Wissel tussen maandelijkse of jaarlijkse facturatie en profiteer van proefperiodes.
          </p>
        </div> */}

      <div className="flex justify-center items-center gap-2 mr-4">
        <Switch
          checked={packageType === PackageTypeEnum.YEARLY}
          onCheckedChange={(checked) =>
            setPackageType(checked ? PackageTypeEnum.YEARLY : PackageTypeEnum.MONTHLY)
          }
        />
        <Label htmlFor="toggle-billing-interval">{toggleLabel}</Label>
      </div>

      {isError && (
        <div className="mb-8">
          <div className="rounded-lg border border-red-400 bg-red-500/10 p-4 text-sm text-red-100">
            Kon de beschikbare pakketten niet ophalen. Probeer het later opnieuw.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <SkeletonRow />
        ) : packageOptions.length === 0 ? (
          <div className="col-span-full rounded-lg border border-white/10 bg-white/5 p-6 text-center">
            Er zijn momenteel geen pakketten beschikbaar voor de geselecteerde betaalperiode.
          </div>
        ) : (
          packageOptions.map(({ pkg, item }) => (
            <PackageColumn
              key={item.id}
              pkg={pkg}
              item={item}
              isActive={activePackageItemId === item.id}
              onSelect={handleSelectPackage}
              disabled={isUpdating}
              // isBestSeller={
              //   item.interval === "month" &&
              //   item.unit_amount ===
              //     Math.min(
              //       ...packageOptions
              //         .filter(({ item }) => item.interval === "month")
              //         .map(({ item }) => item.unit_amount)
              //     )
              // }
            />
          ))
        )}
      </div>
    </section>
  );
};

const SkeletonRow = () => (
  <>
    {Array.from({ length: 3 }).map((_, index) => (
      <div key={index} className="flex flex-col">
        <div className="flex flex-grow flex-col space-y-2 rounded-lg border border-white/10 bg-white/5 p-6 backdrop-blur">
          <div className="space-y-3">
            <div className="h-6 w-36 rounded bg-white/10" />
            <div className="h-12 w-24 rounded bg-white/10" />
          </div>
          <div className="h-16 w-full rounded bg-white/10" />
          <div className="space-y-2">
            <div className="h-4 w-3/4 rounded bg-white/10" />
            <div className="h-4 w-2/3 rounded bg-white/10" />
            <div className="h-4 w-full rounded bg-white/10" />
          </div>
          <div className="h-10 w-full rounded bg-white/10" />
        </div>
      </div>
    ))}
  </>
);

type PackageColumnProps = {
  pkg: PackageRes;
  item: PackageItemWithStatus;
  isActive: boolean;
  onSelect: (packageItemId: string) => void;
  disabled: boolean;
  isBestSeller?: boolean;
};

const PackageColumn = ({ pkg, item, isActive, onSelect, disabled, isBestSeller }: PackageColumnProps) => {
  const priceLabel = `${formatPrice(item.unit_amount)}`;
  const discountLabel =
    item.discount_amount > 0 ? `${item.discount_amount}% korting` : "Geen korting";
  const trialLabel =
    item.trial_period > 0
      ? `${item.trial_period} dagen proefperiode`
      : "Geen proefperiode beschikbaar";

  return (
    <div
      key={item.id}
      className={cn(
        "flex flex-grow flex-col space-y-4 rounded-lg px-4 py-8 border shadow backdrop-blur transition overflow-hidden",
        isActive
          ? "border-primary bg-primary shadow-primary/20"
          : "border-white/15 bg-muted shadow-slate-900/20"
      )}
    >
      {/* {isBestSeller && (
        <div className="absolute right-0 top-0 text-center w-full bg-danger px-3 py-1 text-xs font-semibold text-white rotate-[32deg] translate-y-[1.5rem] translate-x-[5.5rem] shadow-lg">
          Meest gekozen
        </div>
      )} */}

        {item.discount_amount > 0 &&  (
        <div className="absolute right-0 top-0 text-center w-full bg-danger px-3 py-1 text-xs font-semibold text-white rotate-[32deg] translate-y-[1.5rem] translate-x-[5.5rem] shadow-lg">
          {discountLabel}
        </div>
      )}

      <div className="flex flex-grow flex-col space-y-6">
      <div className="space-y-1">
        <h3 className={cn("text-lg font-semibold", isActive ? "text-white" : "text-primary")}>
          {pkg.name}
        </h3>
        <p className="font-bold">
          <span className={cn("text-[30px] font-semibold", isActive ? "text-white" : "text-primary")}>
            {priceLabel}
          </span>
          <span className={cn("text-sm font-medium", isActive ? "text-indigo-100" : "text-muted-foreground")}>
            / {intervalLabelMap[item.interval]}
          </span>
        </p>
      </div>

      <p className={cn("leading-relaxed text-sm", isActive ? "text-white" : "")}>
        {trialLabel}
      </p>


      <ul className={cn("space-y-1 text-[14px]", isActive ? "text-indigo-100" : "")}>
        {pkg.features.map((feature, index) => (
          <FeatureRow key={index} label={feature.name} />
        ))}
      </ul>
    </div>
      {/* {item.discount_valid_at && (
            <FeatureRow
              label={`Korting geldig tot (${item.discount_amount}% )`}
            />
          )} */}

    {isActive ? (
      <span className="text-center h-10 px-4 py-2 text-sm font-semibold text-white">
        Huidig pakket
      </span> 
    ): (
      <Button
        onClick={() => onSelect(item.id)}
        disabled={isActive || disabled}
        // variant={isActive ? "outline" : "default"}
        className={cn(isActive ? "bg-white text-primary" : "")}
      >
        {disabled ? (
          <span className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Bezig met verwerken...
          </span>
        ) : isActive ? (
          "Huidig pakket"
        ) : (
          "Selecteer pakket"
        )}
      </Button>
    )}
    </div >
  );
};

const FeatureRow = ({ label }: {
  label: string;
}) => (
  <li className="flex items-center gap-1">
    <CheckCircle2 className="h-4 w-fit" />
    <span className="w-auto text-[14px]">
      {label}
    </span>
  </li>
);
