
import React from "react";
// import { Button } from "@/components/ui/button";
import { Shield, } from "lucide-react";
import { CompanyRoleRes } from "@/zustand/types/companyT";

interface RoleListProps {
  roles: CompanyRoleRes[];
  selectedRole: CompanyRoleRes | null;
  onSelectRole: (role: CompanyRoleRes) => void;
  onEditRole: (role: CompanyRoleRes) => void;
  onAddRole: () => void;
}

export const RoleList: React.FC<RoleListProps> = ({
  roles,
  selectedRole,
  onSelectRole,
  onEditRole,
  onAddRole,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Shield className="h-5 w-5" /> Rollen
        </h3>
        {/* TODO: Disable for now */}
        {/* <Button size="sm" onClick={onAddRole}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Rol toevoegen
        </Button> */}
      </div>

      <div className="space-y-2">
        {roles.map((role) => (
          <div
            key={role.id}
            className={`p-3 border rounded-md cursor-pointer hover:bg-accent hover:text-white ${selectedRole?.id === role.id ? 'bg-accent text-white' : ''}`}
            onClick={() => onSelectRole(role)}
          >
            <div className="flex items-center justify-between">
              <div className="space-y-0">
                <h4 className="text-[16px] capitalize">{role.name}</h4>
                {role.description && (
                  <p className="text-[12px]">{role.description}</p>
                )}
              </div>
              {/* TODO: Disable for now */}
              {/* {role.name.toLowerCase() !== "admin" && (
                <PencilIcon
                  className="h-4 w-fit"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditRole(role);
                  }}
                />
              )} */}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
