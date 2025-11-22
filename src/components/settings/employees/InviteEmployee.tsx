import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormProvider, UseFormReturn } from "react-hook-form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { EmployeeReq, EmployeeRoleMap } from "@/zustand/types/employeeT";
import { UserIcon, Mail } from "lucide-react";
import PhoneNumber from "@/components/ui/phone-number";
import {
  useGetCompanyRoles,
  useGetMyWorkDays,
} from "@/zustand/hooks/useSetting";
import { ApiError } from "@/zustand/types/apiT";
import { InputCurrency } from "@/components/ui/input-currency";
import { formatCapitalizeEachWord } from "@/utils/format";
import { Select, SelectTrigger, SelectLabel, SelectItem, SelectValue, SelectContent } from "@/components/ui/select";

interface InviteEmployeeProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (employee: EmployeeReq) => void;
  methods: UseFormReturn<EmployeeReq, ApiError, EmployeeReq>

}


export const InviteEmployee: React.FC<InviteEmployeeProps> = ({
  open,
  onOpenChange,
  onSubmit,
  methods,
}) => {

  const getCompanyRolesZ = useGetCompanyRoles({ page: 1, per_page: 100 });
  const getMyWorkDaysZ = useGetMyWorkDays({ page: 1, per_page: 100 });

  const watchStart = methods.watch("start_time");
  const watchEnd = methods.watch("end_time");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nieuwe medewerker toevoegen</DialogTitle>
          <DialogDescription>
            Vul de gegevens van de nieuwe medewerker in.
          </DialogDescription>
        </DialogHeader>

        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-3">
            <Input
              label={"Naam"}
              placeholder={"Voer de naam van het teamlid in"}
              id="name"
              type="text"
              icon={<UserIcon className="h-5 w-5" />}
              rules={{
                register: methods.register,
                name: "name",
                options: {
                  required: "Naam is verplicht",
                },
                errors: methods.formState.errors,
              }}
            />

            <Input
              label={"E-mail"}
              placeholder={"Voer het e-mailadres van het teamlid in"}
              id="email"
              type="email"
              icon={<Mail className="h-5 w-5" />}
              rules={{
                register: methods.register,
                name: "email",
                options: {
                  required: "E-mail is verplicht",
                },
                errors: methods.formState.errors,
              }}
            />

            <PhoneNumber
              label={"Telefoonnummer"}
              rules={{
                control: methods.control,
                name: "phone",
                options: {
                  required: "Telefoonnummer is verplicht",
                },
                errors: methods.formState.errors,
              }}
            />

            {/* <FormField
              control={methods.control}
              name="company_user_role_id"
              rules={{
                required: "Rol is verplicht",
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rol</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="flex flex-col space-y-1"
                    >
                      {getCompanyRolesZ.isSuccess &&
                        getCompanyRolesZ.data.result.data.map((role) =>
                          <FormItem
                            key={role.id}
                            className="flex items-center space-x-3 space-y-0">
                            <FormControl>
                              <RadioGroupItem value={role.id} />
                            </FormControl>
                            <FormLabel className="text-[14px] !font-normal">
                              {formatCapitalizeEachWord(role.name)}
                            </FormLabel>
                          </FormItem>
                        )}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            /> */}

            <FormField
              control={methods.control}
              name="company_user_role_id"
              rules={{
                required: "Rol is verplicht",
              }}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormItem>
                    <FormLabel>Rol</FormLabel>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecteer een rol" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {getCompanyRolesZ.isSuccess &&
                        getCompanyRolesZ.data.result.data.filter(role => role.name !== EmployeeRoleMap.owner.value).map((role) => (
                          <SelectItem key={role.id} value={role.id}>
                            {formatCapitalizeEachWord(role.name)}
                          </SelectItem>
                        ))}
                    </SelectContent>
                    <FormMessage />
                  </FormItem>
                </Select>
              )}
            />

            <FormField
              control={methods.control}
              name="work_days"
              rules={{
                required: "Werkdagen zijn verplicht",
                validate: (value) =>
                  (Array.isArray(value) && value.length > 0) ||
                  "Werkdagen zijn verplicht",
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Dagen waarop de medewerker werkt
                  </FormLabel>
                  <div className="grid grid-cols-2 gap-2">
                    {getMyWorkDaysZ.isSuccess &&
                      getMyWorkDaysZ.data.result.data.map((day) => {
                        const checked = field.value?.includes(day.id);
                        return (
                          <FormItem
                            key={day.id}
                            className="flex items-center space-x-2"
                          >
                            <FormControl>
                              <Checkbox
                                checked={checked}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    field.onChange([...(field.value || []), day.id]);
                                  } else {
                                    field.onChange(
                                      (field.value || []).filter((id) => id !== day.id)
                                    );
                                  }
                                }}
                              />
                            </FormControl>
                            <FormLabel className="text-[14px] !font-normal !mt-0">{day.name}</FormLabel>
                          </FormItem>
                        );
                      })}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <InputCurrency
              rules={{
                name: "day_rate",
                control: methods.control,
                options: {
                  required: "Dagtarief is verplicht",
                },
                errors: methods.formState.errors,
              }}
              label={"Dagtarief"}
              placeholder="Voer het dagtarief in"
              id="day_rate"
              type="text"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField
                control={methods.control}
                name="start_time"
                rules={{
                  required: "Starttijd is verplicht",
                  validate: (value) =>
                    value < watchEnd ||
                    "Starttijd moet voor de eindtijd liggen",
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{"Starttijd"}</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={methods.control}
                name="end_time"
                rules={{
                  required: "Eindtijd is verplicht",
                  validate: (value) =>
                    value > watchStart ||
                    "Eindtijd moet na de starttijd liggen",
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{"Eindtijd"}</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button type="submit">Medewerker toevoegen</Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
};
