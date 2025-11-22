import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CardContent, CardFooter } from "@/components/ui/card";
import { LockIcon, UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { useLocalization } from "@/hooks/useLocalization";
import { useRegisterEmployee, useVerifyRegisterEmployee } from "@/zustand/hooks/useAuth";
import { useSearchParams } from "react-router-dom";
import { RegisterEmployeeReq } from "@/zustand/types/authT";
import PhoneNumber from "@/components/ui/phone-number";

const RegisterEmployee = () => {
  const { currentLocal } = useLocalization();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const methods = useForm<RegisterEmployeeReq>({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      password_confirmation: "",
      token,
    },
  });

  const registerEmployeeZ = useRegisterEmployee(methods);
  const verifyRegisterEmployeeZ = useVerifyRegisterEmployee(token, methods);

  /**
   * Function to handle form submission
   * 
   * @param data - Form data containing user registration information
   * @returns {Promise<void>}
   */
  const onSubmit = async (data: RegisterEmployeeReq): Promise<void> => {
    const newData = {
      ...data,
      language: currentLocal,
    };
    await registerEmployeeZ.mutateAsync(newData);
  };

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)}>
      <CardContent className="space-y-4">
        {verifyRegisterEmployeeZ.isSuccess && (
          <div>
            <p className="text-[14px]">
              Hii <b>{verifyRegisterEmployeeZ.data.result.name}</b>,
              {"U heeft een medewerker uitgenodigd om deel te nemen"}{" "}
              <span className="text-primary font-semibold">
                {verifyRegisterEmployeeZ.data.result.company_name}.
              </span>
            </p>

            <p className="text-[14px]">
              {"Vul hieronder de gegevens in om het account aan te maken."}
            </p>
          </div>
        )}
        <Input
          label={"Naam medewerker"}
          placeholder={"Vul de naam van de medewerker in"}
          id="name"
          type="text"
          icon={<LockIcon className="h-5 w-5 " />}
          disabled
          rules={{
            register: methods.register,
            name: "name",
            options: {
              required: "Naam van medewerker is verplicht"
            },
            errors: methods.formState.errors,
          }}
        />
        <Input
          label={"E-mailadres medewerker"}
          placeholder={"Vul het e-mailadres van de medewerker in"}
          id="email"
          type="email"
          icon={<LockIcon className="h-5 w-5 " />}
          disabled
          rules={{
            register: methods.register,
            name: "email",
            options: {
              required: "E-mailadres van medewerker is verplicht"
            },
            errors: methods.formState.errors,
          }}
        />
        <PhoneNumber
          label={"Telefoon medewerker"}
          disabled
          rules={{
            control: methods.control,
            name: "phone",
            options: {
              required: "Telefoonnummer van medewerker is verplicht"
            },
            errors: methods.formState.errors,
          }}
        />

        <Input
          label={"Wachtwoord medewerker"}
          placeholder={"Vul het wachtwoord van de medewerker in"}
          id="password"
          type="password"
          icon={<LockIcon className="h-5 w-5 " />}
          rules={{
            register: methods.register,
            name: "password",
            options: {
              required: "Wachtwoord van medewerker is verplicht"
            },
            errors: methods.formState.errors,
          }}
        />
        <Input
          label={"Bevestig wachtwoord medewerker"}
          placeholder={"Bevestig het wachtwoord van de medewerker"}
          id="password-confirmation"
          type="password"
          icon={<LockIcon className="h-5 w-5 " />}
          rules={{
            register: methods.register,
            name: "password_confirmation",
            options: {
              required: "Wachtwoordbevestiging van medewerker is verplicht",
              validate: (value) => {
                if (value !== methods.watch("password")) {
                  return "Wachtwoordbevestiging van medewerker komt niet overeen"
                }
              },
            },
            errors: methods.formState.errors,
          }}
        />
      </CardContent>
      <CardFooter className="flex flex-col space-y-4">
        <Button type="submit" className="w-full"
          loading={registerEmployeeZ.isPending}
        >
          <UserPlus className="mr-2 h-4 w-4" />
          {"Medewerker registreren"}
        </Button>
        <p className="text-sm text-muted-foreground text-center">
          {"Heeft de medewerker al een account?"}
          <Link
            to="/login"
            className="text-primary hover:text-primary/90 hover:underline"
          >
            {"Log hier in"}
          </Link>
        </p>
      </CardFooter>
    </form>
  );
};

export default RegisterEmployee;
