import { useProfileStore } from "@/zustand/stores/profileStore";
import { NavigateOptions, To, useNavigate } from "react-router-dom";

export default function useCustomNavigate() {
      const navigate = useNavigate();
      const {profile} = useProfileStore();

      const customNavigate = (to: To, options?: NavigateOptions) => {
        navigate(to, options);
      };

      return customNavigate;
    }