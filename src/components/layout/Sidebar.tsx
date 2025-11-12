import React from "react";
import { useLocation } from "react-router-dom";
import { NavLink } from "./NavLink";
import { SidebarHeader } from "./SidebarHeader";
import { SidebarFooter } from "./SidebarFooter";
import { useSidebarItems } from "@/hooks/useSidebarItems";
import { useProfileStore } from "@/zustand/stores/profileStore";
import { AccEnum } from "@/zustand/types/authT";

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const items = useSidebarItems();
  const {profile } = useProfileStore();

  return (
    <div className="h-full bg-sidebar flex flex-col text-sidebar-foreground">
      <SidebarHeader />
      <nav className="flex-1 p-4 space-y-1 min-w-[248px]">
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
      {profile && profile.acc !== AccEnum.Admin && (
        <SidebarFooter />
      )}
    </div>
  );
};
