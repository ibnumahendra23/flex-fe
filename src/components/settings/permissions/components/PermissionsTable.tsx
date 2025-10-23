import React, { useMemo, useState, Fragment } from "react";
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
  ChevronDown,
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

const formatSegment = (segment: string): string =>
  segment
    .split(/[-_]/g)
    .filter(Boolean)
    .map((word) => capitalize(word))
    .join(" ");

const formatGroupLabel = (value: string): string =>
  value
    .split(/[._]/g)
    .filter(Boolean)
    .map((segment) => formatSegment(segment))
    .join(" ");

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

const splitModuleKey = (key: CompanyModuleType): string[] =>
  key
    .replace(/\//g, ".")
    .split(".")
    .filter(Boolean);

const groupModules = (keys: CompanyModuleType[]) => {
  const groups = new Map<string, CompanyModuleType[]>();
  keys.forEach((key) => {
    const parts = splitModuleKey(key);
    const group = parts[0] ?? key;
    if (!groups.has(group)) {
      groups.set(group, []);
    }
    groups.get(group)!.push(key);
  });

  return Array.from(groups.entries()).map(([group, modules]) => [group, modules.sort()] as const);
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

  const grouped = useMemo(() => groupModules(moduleKeys), [moduleKeys]);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    grouped.forEach(([group]) => {
      initial[group] = true;
    });
    return initial;
  });

  const toggleGroup = (group: string) => {
    setOpenGroups((prev) => ({ ...prev, [group]: !prev[group] }));
  };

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
          grouped.map(([group, modules]) => (
            <Fragment key={group}>
              <TableRow className="bg-muted/40">
                <TableCell className="font-semibold" colSpan={1 + actionOrder.length}>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between"
                    onClick={() => toggleGroup(group)}
                  >
                    <span className="flex items-center gap-2">
                      {getModuleIcon(group)}
                      {formatGroupLabel(group)}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${openGroups[group] ? "rotate-180" : "rotate-0"}`}
                    />
                  </button>
                </TableCell>
              </TableRow>
              {openGroups[group] &&
                modules.map((moduleKey) => {
                  const availableForModule = availablePermissions[moduleKey] ?? PERMISSION_ACTIONS;
                  const modulePermissions = selectedRole.permissions[moduleKey] ?? [];
                  const parts = splitModuleKey(moduleKey);
                  const labelParts = parts.length > 1 ? parts.slice(1) : parts;
                  const displayLabel =
                    labelParts.length > 0
                      ? labelParts.map((part) => formatGroupLabel(part)).join(" ")
                      : formatGroupLabel(parts[0] ?? moduleKey);

                  return (
                    <TableRow key={moduleKey}>
                      <TableCell className="font-medium pl-6">
                        <div className="flex items-center gap-2">
                          <span>{displayLabel}</span>
                        </div>
                      </TableCell>
                      {actionOrder.map((action) => {
                        const isAvailable = availableForModule.includes(action);
                        const isChecked = modulePermissions.includes(action);
                        const isDisabled = disabled || !isAvailable;

                        return (
                          <TableCell key={action} className="text-center">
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
                })}
            </Fragment>
          ))
        )}
      </TableBody>
    </Table>
  );
};
