// English annotations
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { InputCurrency } from '@/components/ui/input-currency';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { AdminPackageForm } from '@/zustand/types/adminPackageT';
import CurrencyInputCore from "react-currency-input-field";

type Props = {
  pkgIndex: number;
  name: string;
};

export function PackageCard({ pkgIndex, name }: Props) {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<AdminPackageForm>();

  const items = useWatch({ control, name: `packages.${pkgIndex}.items` }) ?? [];

  const path = (itemIdx: number, field: keyof AdminPackageForm['packages'][number]['items'][number]['data']) =>
    `packages.${pkgIndex}.items.${itemIdx}.data.${field}` as const;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-primary">{name}</CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {items.map((it, itemIdx: number) => (
          <div key={it.item_id} className="space-y-4 border-b pb-4 last:border-b-0 last:pb-0">
            <div className="flex items-center justify-between">
              <Label className="text-base">
                {it.interval === 'month' ? 'Maandelijks' : 'Jaarlijks'} ({(it.currency ?? 'eur').toUpperCase()})
              </Label>
              <span className="text-xs text-muted-foreground">Interval: {it.interval}</span>
            </div>

            <InputCurrency
              label='Tarief'
              rules={{
                control,
                name: path(itemIdx, 'unit_amount'),
                options: { required: 'Tarief is verplicht' },
                errors,
              }}
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                type="number"
                label='Proefperiode'
                min={0}
                rules={{
                  register,
                  name: path(itemIdx, 'trial_period'),
                  options: {
                    required: 'Proefperiode is verplicht',
                    valueAsNumber: true,
                    min: 0
                  },
                  errors,
                }}
              />

              {/* <Input
                type="number"
                label='Korting'
                min={0}
                rules={{
                  register,
                  name: path(itemIdx, 'discount_amount'),
                  options: {
                    valueAsNumber: true,
                    min: 0
                  },
                  errors,
                }}
              /> */}

              <div className="relative space-y-1">
                <Label htmlFor={path(itemIdx, 'discount_amount')}>Korting (%)</Label>
                <Controller
                  control={control}
                  name={path(itemIdx, 'discount_amount')}
                  rules={{
                    required: "Korting bedrag is verplicht",
                    validate: {
                      range: value => {
                        const numValue = parseFloat(value as string);
                        return (numValue >= 0 && numValue <= 100) || "Korting percentage moet tussen 0 en 100 liggen";
                      }
                    }
                  }}
                  render={({ field }) => (
                    <CurrencyInputCore
                      value={field.value ?? ""}
                      onValueChange={(value) => field.onChange(value)}
                      decimalsLimit={2}
                      decimalSeparator=","
                      groupSeparator="."
                      suffix={" %"}
                      className="min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                    />
                  )}
                />
              </div>
            </div>

            <Input
              type="date"
              label='Korting geldig tot'
              placeholder="30"
              rules={{
                register,
                name: path(itemIdx, 'discount_valid_at'),
                options: {
                  required: false,
                },
                errors,
              }}
            />
            {/* <Controller
            control={control}
            name="discount_amount"
            rules={{
              required: "Korting bedrag is verplicht",
              validate: {
                range: value => {
                  const numValue = parseFloat(value as string);
                  if (discountType === "percentage") {
                    return (numValue >= 0 && numValue <= 100) || "Korting percentage moet tussen 0 en 100 liggen";
                  }
                  return numValue >= 0 || "Korting bedrag moet positief zijn";
                }
              }
            }}
            render={({ field }) => (
              <CurrencyInputCore
                value={field.value}
                onValueChange={(value) => field.onChange(value)}
                decimalsLimit={2}
                decimalSeparator=","
                groupSeparator="."
                suffix={discountType === "percentage" ? " %" : ""}
                prefix={discountType === "fixed" ? "€ " : ""}
                className="w-full text-right border rounded px-3 py-2 focus-visible:outline-none"
              />
            )}
          /> */}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}