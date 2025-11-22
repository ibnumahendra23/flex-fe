
import React, { useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { ProfileReq } from "@/zustand/types/profileT";
import { UserIcon, Mail } from "lucide-react";
import PhoneNumber from "@/components/ui/phone-number";
import { useShowMyProfile, useUpdateMyProfile } from "@/zustand/hooks/useProfile";

export const PersonalInfoSettings: React.FC = () => {
  const showMyProfileZ = useShowMyProfile();
  const updateMyProfileZ = useUpdateMyProfile();

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProfileReq>({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
    },
  });

  useEffect(() => {
    if (showMyProfileZ.isSuccess) {
      setValue("name", showMyProfileZ.data.result.name);
      setValue("email", showMyProfileZ.data.result.email);
      setValue("phone", showMyProfileZ.data.result.phone);
    }
  }, [showMyProfileZ.isSuccess, showMyProfileZ.data, setValue]);

  const onSubmit = async (data: ProfileReq): Promise<void> => {
    try {
      await updateMyProfileZ.mutateAsync(data);
    } catch (error) {
      throw new Error("Failed to update profile");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Card>
        <CardHeader>
          <CardTitle>Persoonlijke Informatie</CardTitle>
          <CardDescription>
            Werk je accountgegevens bij.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label={"Naam"}
              placeholder={"Vul uw naam in"}
              id="name"
              type="text"
              icon={<UserIcon className="h-5 w-5 " />}
              rules={{
                register,
                name: "name",
                options: {
                  required: "Naam is verplicht"
                },
                errors,
              }}
            />
            <Input
              label={"E-mailadres"}
              placeholder={"Vul uw e-mailadres in"}
              id={'email'}
              type="email"
              icon={<Mail className="h-5 w-5 " />}
              rules={{
                register,
                name: "email",
                options: {
                  required: "E-mailadres is verplicht"
                },
                errors,
              }}
              disabled
            />
            <PhoneNumber
              label={"Telefoonnummer"}
              rules={{
                control,
                name: "phone",
                options: {
                  required: "Telefoonnummer is verplicht"
                },
                errors,
              }}
              disabled
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button type="submit"
            loading={updateMyProfileZ.isPending}
          >Wijzigingen Opslaan</Button>
        </CardFooter>
      </Card>
    </form>
  );
};
