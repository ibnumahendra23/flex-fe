import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CardContent, CardFooter } from "@/components/ui/card";
import { LogIn, Mail, Lock } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { LoginReq } from "@/zustand/types/authT";
import { useLogin } from "@/zustand/hooks/useAuth";
import { Checkbox } from "@/components/ui/checkbox";

const Login = () => {
  const loginZ = useLogin();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<LoginReq>({
    defaultValues: {
      email: "",
      password: "",
      remember_me: false,
    },
  });

  /**
   * Function to handle form submission
   * 
   * @param data - Form data containing user login information
   * @returns {Promise<void>}
   */
  const onSubmit = async (data: LoginReq): Promise<void> => {
    loginZ.mutateAsync(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <CardContent className="space-y-4">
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
              required: "E-mailadres is verplicht",
            },
            errors,
          }}
        />
        <Input
          label={"Wachtwoord"}
          placeholder={"Vul uw wachtwoord in"}
          id={'password'}
          type="password"
          icon={<Lock className="h-5 w-5 " />}
          rules={{
            register,
            name: "password",
            options: {
              required: "Wachtwoord is verplicht",
            },
            errors,
          }}
        />

        <div className="flex items-center space-x-2">
          <Controller
            name="remember_me"
            control={control}
            render={({ field }) => (
              <Checkbox
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(!!checked)}
                id="remember_me"
              />
            )}
          />
          <label htmlFor="remember_me" className="text-sm">
            {"Onthoud mij"}
          </label>
        </div>

        <Link
          to="/forgot-password"
          className="inline-block text-sm text-primary hover:text-primary/90 hover:underline"
        >
          {"Wachtwoord vergeten?"}
        </Link>
      </CardContent>
      <CardFooter className="flex flex-col space-y-4">
        <Button type="submit" className="w-full"
          loading={loginZ.isPending}
        >
          <LogIn className="mr-2 h-4 w-4" />
          {"Inloggen"}
        </Button>
        <p className="text-sm text-muted-foreground text-center">
          {"Heeft u nog geen account?"}{" "}
          <Link
            to="/register"
            className="text-primary hover:text-primary/90 hover:underline"
          >
            {"Registreer hier"}
          </Link>
        </p>
      </CardFooter>
    </form>
  );
};

export default Login;
