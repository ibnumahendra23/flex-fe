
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
  const role = profile?.role;

  // const items = useMemo(() => {
  //   const base = resolveMenuByRole(role);
  //   return filterMenuByContext(base, { role, permission });
  // }, [role, permission]);

  const items = useMemo(() => {
    if (!role) return [];
    const base = resolveMenuByRole(role);
    return filterMenuByContext(base, { role });
  }, [role]);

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
