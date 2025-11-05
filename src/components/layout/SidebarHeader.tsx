
import { useProfileStore } from "@/zustand/stores/profileStore";
import { AccEnum } from "@/zustand/types/authT";
import React from "react";

export const SidebarHeader: React.FC = () => {
  const {profile } = useProfileStore();
  const acc = profile?.acc;

  const RenderRole = () => {
    switch (acc) {
      case AccEnum.Admin:
        return <span className="text-xs opacity-70">Admin</span>;
      case AccEnum.CompanyUserWithCompany:
      case AccEnum.CompanyUserWithoutCompany:
        return <span className="text-xs opacity-70">Company</span>;
      case AccEnum.EmployeeAdministrator:
        return <span className="text-xs opacity-70">Employee Administrator</span>;
      case AccEnum.EmployeeSales:
        return <span className="text-xs opacity-70">Employee Sales</span>;
      default:
        return null;
    }
  };

  return (
    <div className="p-2 border-b border-sidebar-border">
      <h1 className="text-lg font-bold text-white">Flexavi</h1>
      <p className="text-xs opacity-70">CRM voor dakbedrijven</p>
      {profile && (
        <div className="mt-4">
          <RenderRole />
        </div>
      )}
    </div>
  );
};
