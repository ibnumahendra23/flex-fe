
import React from "react";
import { Button } from "@/components/ui/button";
import { Shield, Plus, PencilIcon } from "lucide-react";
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
        <Button size="sm" onClick={onAddRole}>
          <Plus className="h-4 w-4 mr-2" />
          Rol toevoegen
        </Button>
      </div>

      <div className="space-y-2">
        {roles.map((role) => (
          <div
            key={role.id}
            className={`p-3 border rounded-md cursor-pointer hover:bg-accent ${selectedRole?.id === role.id ? 'bg-accent text-white' : ''}`}
            onClick={() => onSelectRole(role)}
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-[16px] capitalize">{role.name}</h4>
                {role.description && (
                  <p className="text-[12px]">{role.description}</p>
                )}
              </div>
              {role.name.toLowerCase() !== "admin" && (
                <PencilIcon
                  className="h-4 w-4 text-muted-foreground hover:text-accent-foreground  "
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditRole(role);
                  }}
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
