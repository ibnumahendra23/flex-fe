
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { DateRangeField } from "./DateRangeField";
import { AppointmentReq } from "@/zustand/types/appointmentT";
import { useFormContext } from "react-hook-form";
import { CustomerCard } from "@/components/quotes/customer/CustomerCard";
import { AppointmentTypeField } from "./AppointmentTypeField";
import { Input } from "@/components/ui/input";
import PostalCode from "@/components/ui/postal-code";
import { useGetMyAgendaSettings } from "@/zustand/hooks/useSetting";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { SelectList } from "@/components/ui/select-list";
import { useGetInvoices } from "@/zustand/hooks/useInvoice";
import { useDebounce } from "use-debounce";
import { Label } from "@/components/ui/label";

interface NewAppointmentFormProps {
  onSubmit: (data: AppointmentReq) => Promise<void>;
  isLoading?: boolean;
}

export const NewAppointmentForm: React.FC<NewAppointmentFormProps> = ({
  onSubmit,
  isLoading = false,
}) => {
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<AppointmentReq>();
  const appointmentType = watch("appointment_type");
  const agendaZ = useGetMyAgendaSettings(defaultParams);
  const blocks = agendaZ.data?.result.data ?? [];
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, 500);
  const [params, setParams] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
  });

  useEffect(() => {
    setParams((prev) => ({
      ...prev,
      search: debouncedSearch,
      page: 1,
      filters: {
        status: "paid"
      }
    }));
  }, [debouncedSearch]);

  const invoicesZ = useGetInvoices(params);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Input
            id="title"
            label="Titel"
            placeholder="Voer een titel in..."
            rules={{
              register,
              name: "title",
              options: { required: "Titel is verplicht" },
              errors,
            }}
          />
          <Textarea
            label="Omschrijving"
            placeholder="Voer een omschrijving in..."
            className="min-h-[100px]"
            rules={{
              register,
              name: "description",
              options: {
              },
              errors,
            }}
          />
          <AppointmentTypeField />
          <DateRangeField blocks={blocks} />
        </div>

        <div className="space-y-6">
          {appointmentType === "credit" ? (
            <div className="space-y-1">
              <Label>Facturen Koppelen</Label>
              <div className="space-y-4">
                <SelectList
                  name="invoices"
                  placeholder="Zoek bestaande facturen..."
                  items={invoicesZ.data?.result.data ?? []}
                  selectedIdsField="invoices"
                  onSearchChange={setSearchInput}
                  onLoadMore={() => {
                    if ((params.page ?? 1) < (invoicesZ.data?.result.meta.last_page || 1)) {
                      setParams((prev) => ({ ...prev, page: (prev.page ?? 1) + 1 }));
                    }
                  }}
                  renderItem={(invoice, selected) => (
                    <div
                      className={`p-2 rounded-md transition-colors border shadow-sm ${selected
                        ? "bg-primary text-white border-primary"
                        : "bg-white hover:bg-blue-50 hover:border-blue-200"
                        }`}
                    >
                      <div className="flex flex-col gap-1">
                        <p className="font-semibold text-sm md:text-base">{invoice.invoice_number}</p>
                        <p className={`${selected ? "text-white" : "text-muted-foreground"}`}>{invoice.expiration_date}</p>
                        <p className={`${selected ? "text-white" : "text-muted-foreground"}`}>{invoice.status}</p>
                      </div>
                    </div>
                  )}
                  rules={{
                    required: "Selecteer minimaal één factuur",
                  }}
                />
              </div>
            </div>
          ) : (
            <>
              <CustomerCard isCard={false} />
              <PostalCode
                register={register}
                fieldPrefix="address"
                errors={errors}
                control={control}
                watch={watch}
                setValue={setValue}
              />
            </>
          )}
        </div>
      </div>

      {/* <RelatedDocumentsField customer={selectedCustomer} /> */}

      <div className="flex justify-end gap-3 pt-4">
        <Button type="submit" loading={isLoading}>Afspraak inplannen</Button>
      </div>
    </form>
  );
};
