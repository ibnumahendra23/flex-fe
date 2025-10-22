import React, { useMemo } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Users,
  Calendar,
  FileText,
  Briefcase,
  Package,
  Settings as SettingsIcon,
  Shield,
} from "lucide-react";
import { CompanyModuleType, CompanyPermissionType, CompanyRoleUi, PERMISSION_ACTIONS } from "@/zustand/types/companyT";

interface PermissionsTableProps {
  selectedRole: CompanyRoleUi;
  onTogglePermission: (moduleKey: CompanyModuleType, permission: CompanyPermissionType) => void;
  availablePermissions: Record<CompanyModuleType, CompanyPermissionType[]>;
  disabled?: boolean;
}

const permissionLabels: Record<CompanyPermissionType, string> = {
  read: "Bekijken",
  create: "Aanmaken",
  update: "Bewerken",
  delete: "Verwijderen",
};

const actionOrder = PERMISSION_ACTIONS;

const capitalize = (value: string): string => {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
};

const formatModuleLabel = (moduleKey: CompanyModuleType): string => {
  return moduleKey
    .split(/[._]/g)
    .filter(Boolean)
    .map((segment) => capitalize(segment.replace(/-/g, " ")))
    .join(" / ");
};

const getModuleIcon = (moduleKey: CompanyModuleType): React.ReactNode => {
  const primary = moduleKey.split(/[._]/g)[0];

  switch (primary) {
    case "leads":
      return <Users className="h-4 w-4" />;
    case "planning":
      return <Calendar className="h-4 w-4" />;
    case "sale":
      return <FileText className="h-4 w-4" />;
    case "project":
      return <Briefcase className="h-4 w-4" />;
    case "products":
      return <Package className="h-4 w-4" />;
    case "settings":
      return <SettingsIcon className="h-4 w-4" />;
    case "help":
      return <Shield className="h-4 w-4" />;
    default:
      return <Shield className="h-4 w-4" />;
  }
};

export const PermissionsTable: React.FC<PermissionsTableProps> = ({
  selectedRole,
  onTogglePermission,
  availablePermissions,
  disabled = false,
}) => {
  const moduleKeys = useMemo(() => {
    const keys = new Set<CompanyModuleType>();
    Object.keys(availablePermissions).forEach((key) => keys.add(key));
    Object.keys(selectedRole.permissions).forEach((key) => keys.add(key));
    return Array.from(keys).sort();
  }, [availablePermissions, selectedRole.permissions]);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[240px]">Module</TableHead>
          {actionOrder.map((action) => (
            <TableHead key={action}>{permissionLabels[action]}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {moduleKeys.length === 0 ? (
          <TableRow>
            <TableCell colSpan={1 + actionOrder.length} className="py-6 text-center text-sm text-muted-foreground">
              Geen permissies beschikbaar.
            </TableCell>
          </TableRow>
        ) : (
          moduleKeys.map((moduleKey) => {
            const availableForModule = availablePermissions[moduleKey] ?? PERMISSION_ACTIONS;
            const modulePermissions = selectedRole.permissions[moduleKey] ?? [];

            return (
              <TableRow key={moduleKey}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    {getModuleIcon(moduleKey)}
                    <span>{formatModuleLabel(moduleKey)}</span>
                  </div>
                </TableCell>
                {actionOrder.map((action) => {
                  const isAvailable = availableForModule.includes(action);
                  const isChecked = modulePermissions.includes(action);
                  const isDisabled = disabled || !isAvailable;

                  return (
                    <TableCell key={action}>
                      <Checkbox
                        checked={isChecked}
                        disabled={isDisabled}
                        onCheckedChange={() => {
                          if (isDisabled) return;
                          onTogglePermission(moduleKey, action);
                        }}
                      />
                    </TableCell>
                  );
                })}
              </TableRow>
            );
          })
        )}
      </TableBody>
    </Table>
  );
};
