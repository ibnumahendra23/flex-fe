import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CardContent, CardFooter } from "@/components/ui/card";
import { LockIcon, Mail, UserIcon, UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { useLocalization } from "@/hooks/useLocalization";
import PhoneNumber from "@/components/ui/phone-number";
import { useRegister } from "@/zustand/hooks/useAuth";
import { RegisterReq } from "@/zustand/types/authT";
const Register = () => {
  const { currentLocal } = useLocalization();

  const methods = useForm<RegisterReq>({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      password_confirmation: "",
    },
  });

  const registerZ = useRegister(methods);

  /**
   * Function to handle form submission
   * 
   * @param data - Form data containing user registration information
   * @returns {Promise<void>}
  */
  const onSubmit = async (data: RegisterReq): Promise<void> => {
    const newData = {
      ...data,
      language: currentLocal,
    };

    registerZ.mutateAsync(newData);
  };

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)}>
      <CardContent className="space-y-4">
        <Input
          label={"Naam"}
          placeholder={"Vul uw naam in"}
          id="name"
          type="text"
          icon={<UserIcon className="h-5 w-5 " />}
          rules={{
            register: methods.register,
            name: "name",
            options: {
              required: "Naam is verplicht"
            },
            errors: methods.formState.errors,
          }}
        />
        <Input
          label={"E-mailadres"}
          placeholder={"Vul uw e-mailadres in"}
          id={'email'}
          type="email"
          icon={<Mail className="h-5 w-5 " />}
          rules={{
            register: methods.register,
            name: "email",
            options: {
              required: "E-mailadres is verplicht"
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
              required: "Telefoonnummer is verplicht"
            },
            errors: methods.formState.errors,
          }}
        />
        <Input
          label={"Wachtwoord"}
          placeholder={"Vul uw wachtwoord in"}
          id="password"
          type="password"
          icon={<LockIcon className="h-5 w-5 " />}
          rules={{
            register: methods.register,
            name: "password",
            options: {
              required: "Wachtwoord is verplicht"
            },
            errors: methods.formState.errors,
          }}
        />
        <Input
          label={"Bevestig wachtwoord"}
          placeholder={"Bevestig uw wachtwoord"}
          id="password_confirmation"
          type="password"
          icon={<LockIcon className="h-5 w-5 " />}
          rules={{
            register: methods.register,
            name: "password_confirmation",
            options: {
              required: "Wachtwoordbevestiging is verplicht",
              validate: (value) => {
                if (value !== methods.watch("password")) {
                  return "Wachtwoordbevestiging komt niet overeen"
                }
              },
            },
            errors: methods.formState.errors,
          }}
        />
      </CardContent>
      <CardFooter className="flex flex-col space-y-4">
        <Button type="submit" className="w-full"
          loading={registerZ.isPending}
        >
          <UserPlus className="mr-2 h-4 w-4" />
          {"Registreren"}
        </Button>
        <p className="text-sm text-muted-foreground text-center">
          {"Heeft u al een account?"}{" "}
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

export default Register;
