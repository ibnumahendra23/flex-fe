import { AdminPackageForm, AdminPackageRes, AdminPackageUpdateReq } from "@/zustand/types/adminPackageT";
import { format } from "date-fns";
import { formatNormalizeCurrency } from "./format";

export function mapApiToForm(data: AdminPackageRes[]): AdminPackageForm {
    return {
        packages: (data ?? []).map((p) => ({
            package_id: p.id,
            name: p.name,
            items: (p.items ?? []).map((it) => ({
                item_id: it.id,
                interval: (it.interval as 'month' | 'year') ?? 'month',
                currency: (it.currency ?? 'eur') as string,
                data: {
                    unit_amount: Number(it.unit_amount ?? 0),
                    trial_period: Number(it.trial_period ?? 0),
                    discount_amount: Number(it.discount_amount ?? 0),
                    discount_valid_at: format(it.discount_valid_at ? new Date(it.discount_valid_at) : new Date(), 'yyyy-MM-dd') ?? null,
                },
            })),
        })),
    };
}

export function mapFormToUpdate(form: AdminPackageForm): AdminPackageUpdateReq {
    return {
        packages: form.packages.map((p) => ({
            package_id: p.package_id,
            items: p.items.map((it) => ({
                item_id: it.item_id,
                data: {
                    unit_amount: formatNormalizeCurrency(it.data.unit_amount ?? 0),
                    trial_period: Number(it.data.trial_period ?? 0),
                    discount_amount: Number(it.data.discount_amount ?? 0),
                    discount_valid_at: it.data.discount_valid_at,
                },
            })),
        })),
    };
}
