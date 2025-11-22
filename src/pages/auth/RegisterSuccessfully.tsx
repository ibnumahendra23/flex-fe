import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { useRegisterStore } from "@/zustand/stores/authStore";
import { useEffect } from "react";

const RegisterSuccessfully = () => {
  const { clearEmail, email } = useRegisterStore();
  const navigate = useNavigate();

  /**
   * Function to handle redirect to login page
   * 
   * @returns {void}
   */
  const handleRedirectLogin = () => {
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
        <p className="">{"Welkom op ons platform!"}
          <span className="font-bold text-primary">
            {" "}{email}
          </span>
        </p>
        <p className="">{"Om uw proefperiode te activeren, log in en voeg uw creditcardgegevens toe."}</p>
      </div>
      <Button
        onClick={handleRedirectLogin}
        className="w-full">{"Inloggen"}</Button>
    </CardContent>
  );
};

export default RegisterSuccessfully;
