import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { useResetPasswordStore } from "@/zustand/stores/authStore";
import { useEffect } from "react";

const ResetPasswordSuccessfully = () => {
  const { clearEmail, email } = useResetPasswordStore();
  const navigate = useNavigate();

  /**
   * Function to handle redirect to login page
   * 
   * @returns {void}
   */
  const handleRedirectLogin = (): void => {
    navigate("/login");
    clearEmail();
  }

  // Redirect to register page if email is not set
  useEffect(() => {
    if (!email) {
      navigate("/register");
    }
  }, [email, navigate]);

  return (
    <CardContent className="space-y-4">
      <div className="text-[14px]">
        <p className="">{"U kunt nu inloggen met uw nieuwe wachtwoord."}&nbsp;
          <span className="font-bold text-primary">
            {" "}{email}
          </span>
        </p>
        <p className="">{"Controleer uw e-mail voor bevestiging."}</p>
      </div>
      <Button
        onClick={handleRedirectLogin}
        className="w-full">{"Inloggen"}</Button>
    </CardContent>
  );
};

export default ResetPasswordSuccessfully;
