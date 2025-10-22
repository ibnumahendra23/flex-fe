
import React, { useMemo } from "react";
import { useLocation } from "react-router-dom";
import { NavLink } from "./NavLink";
import { SidebarHeader } from "./SidebarHeader";
import { SidebarFooter } from "./SidebarFooter";
import { filterMenuByContext, resolveMenuByRole } from "@/utils/sidebarUtils";
import { useProfileStore } from "@/zustand/stores/profileStore";

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const { profile } = useProfileStore();
  const acc = profile?.acc;

  const items = useMemo(() => {
    if (!acc) return [];

    const permission = {
      has_verified_email: profile?.has_verified_email || false,
      has_payment_method: profile?.has_payment_method || false,
    };

    const base = resolveMenuByRole(acc);
    return filterMenuByContext(base, acc, permission);
  }, [profile, acc]);


  return (
    <div className="h-full bg-sidebar flex flex-col text-sidebar-foreground">
      <SidebarHeader />
      <nav className="flex-1 p-4 space-y-1">
        {items.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <NavLink
              key={item.name}
              {...item}
              isActive={isActive}
            />
          );
        })}
      </nav>
      <SidebarFooter />
    </div>
  );
};
