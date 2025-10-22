import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

import { RoleList } from "./components/RoleList";
import { PermissionsTable } from "./components/PermissionsTable";
import { RoleDialog } from "./components/RoleDialog";
import {
  useGetCompanyRolePermissions,
  useCreateCompanyRole,
  useUpdateCompanyRole,
  useUpdateCompanyRolePermissions,
} from "@/zustand/hooks/useSetting";
import {
  CompanyModuleType,
  CompanyPermissionType,
  CompanyRolePermissionItem,
  CompanyRolePermissionRes,
  CompanyRolePermissionsRes,
  CompanyRoleRes,
  CompanyRoleUi,
  EmployeePermission,
  PERMISSION_ACTIONS,
} from "@/zustand/types/companyT";

type RoleItem = CompanyRoleRes & {
  uiPermissions: Record<CompanyModuleType, CompanyPermissionType[]>;
  permissionIds: string[];
};

type PermissionOption = {
  id: string;
  module: CompanyModuleType;
  action: CompanyPermissionType;
  name: string;
};

type PermissionMaps = {
  byId: Map<string, PermissionOption>;
  byModule: Record<CompanyModuleType, PermissionOption[]>;
};

const ACTION_NORMALISER: Record<string, CompanyPermissionType> = {
  read: "read",
  view: "read",
  create: "create",
  update: "update",
  edit: "update",
  delete: "delete",
  remove: "delete",
};

const ensureUnique = <T,>(values: T[]): T[] => Array.from(new Set(values));

const sortPermissions = (actions: CompanyPermissionType[]): CompanyPermissionType[] =>
  PERMISSION_ACTIONS.filter((action) => actions.includes(action));

const parsePermissionName = (name: string): { module: CompanyModuleType; action: CompanyPermissionType } | null => {
  if (!name) return null;

  const normalized = name.toLowerCase().replace(/\s+/g, "");
  const segments = normalized.split(".");
  if (segments.length < 2) return null;

  const rawAction = segments[segments.length - 1];
  const action = ACTION_NORMALISER[rawAction];
  if (!action) return null;

  const moduleSegments = segments.slice(0, segments.length - 1);
  if (moduleSegments.length === 0) return null;

  const moduleKey = moduleSegments.join(".");
  return { module: moduleKey, action };
};

const buildPermissionMaps = (permissions: EmployeePermission[]): PermissionMaps => {
  const byId = new Map<string, PermissionOption>();
  const byModule: Record<CompanyModuleType, PermissionOption[]> = {};

  permissions.forEach((permission) => {
    const parsed = parsePermissionName(permission.name);
    if (!parsed) return;

    const option: PermissionOption = {
      id: permission.id,
      module: parsed.module,
      action: parsed.action,
      name: permission.name,
    };

    byId.set(option.id, option);

    if (!byModule[option.module]) {
      byModule[option.module] = [];
    }

    const existing = byModule[option.module];
    if (!existing.some((item) => item.action === option.action)) {
      existing.push(option);
      existing.sort(
        (a, b) => PERMISSION_ACTIONS.indexOf(a.action) - PERMISSION_ACTIONS.indexOf(b.action)
      );
    }
  });

  return { byId, byModule };
};

const collectEmployeePermissions = (roles: CompanyRolePermissionsRes): EmployeePermission[] => {
  const map = new Map<string, EmployeePermission>();

  roles.forEach((role) => {
    role.permissions?.forEach((item) => {
      const permission = item.permission;
      if (permission) {
        map.set(permission.id, permission);
      }
    });
  });

  return Array.from(map.values());
};

const mapRoleResToRole = (role: CompanyRolePermissionRes, maps: PermissionMaps): RoleItem => {
  const permissionsRecord: Record<CompanyModuleType, CompanyPermissionType[]> = {};
  const permissionIds: string[] = [];

  const rolePermissions: CompanyRolePermissionItem[] = role.permissions ?? [];

  rolePermissions.forEach((item) => {
    const permission = item.permission;
    if (!permission) return;

    const option = maps.byId.get(permission.id);
    if (!option) return;

    if (!permissionsRecord[option.module]) {
      permissionsRecord[option.module] = [];
    }

    if (!permissionsRecord[option.module].includes(option.action)) {
      permissionsRecord[option.module].push(option.action);
      permissionsRecord[option.module] = sortPermissions(permissionsRecord[option.module]);
    }

    permissionIds.push(option.id);
  });

  Object.keys(maps.byModule).forEach((moduleKey) => {
    if (!permissionsRecord[moduleKey]) {
      permissionsRecord[moduleKey] = [];
    }
  });

  return {
    ...role,
    description: role.description ?? "",
    uiPermissions: permissionsRecord,
    permissionIds: ensureUnique(permissionIds),
  } as RoleItem;
};

const formatRoleDefaults = (role: CompanyRoleRes | null) => ({
  name: role?.name ?? "",
  description: role?.description ?? "",
});

export const PermissionsSettings: React.FC = () => {
  const queryClient = useQueryClient();

  const getCompanyRolePermissionsZ = useGetCompanyRolePermissions();
  const createCompanyRoleZ = useCreateCompanyRole();
  const updateCompanyRoleZ = useUpdateCompanyRole();
  const updateCompanyRolePermissionsZ = useUpdateCompanyRolePermissions();

  const rolesData = useMemo(
    () => getCompanyRolePermissionsZ.data?.result ?? [],
    [getCompanyRolePermissionsZ.data?.result]
  );

  const permissionList = useMemo(() => collectEmployeePermissions(rolesData), [rolesData]);
  const permissionMaps = useMemo(() => buildPermissionMaps(permissionList), [permissionList]);

  const availablePermissionsForUI: Record<CompanyModuleType, CompanyPermissionType[]> = useMemo(() => {
    const map: Record<CompanyModuleType, CompanyPermissionType[]> = {};

    Object.entries(permissionMaps.byModule).forEach(([moduleKey, options]) => {
      map[moduleKey] = ensureUnique(options.map((option) => option.action));
    });

    rolesData.forEach((role) => {
      role.permissions?.forEach((item) => {
        const parsed = parsePermissionName(item.permission?.name ?? "");
        if (!parsed) return;
        if (!map[parsed.module]) {
          map[parsed.module] = ensureUnique([parsed.action]);
        }
      });
    });

    return map;
  }, [permissionMaps, rolesData]);

  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);

  const selectedRole = roles.find((role) => role.id === selectedRoleId) ?? null;

  const isLoading = getCompanyRolePermissionsZ.isLoading;
  const isSavingRole = createCompanyRoleZ.isPending || updateCompanyRoleZ.isPending;
  const isUpdatingPermissions = updateCompanyRolePermissionsZ.isPending;

  useEffect(() => {
    if (rolesData.length === 0) {
      setRoles([]);
      setSelectedRoleId(null);
      return;
    }

    const mappedRoles = rolesData.map((role) => mapRoleResToRole(role, permissionMaps));
    setRoles(mappedRoles);
  }, [rolesData, permissionMaps]);

  useEffect(() => {
    if (roles.length === 0) {
      setSelectedRoleId(null);
      return;
    }

    if (!selectedRoleId || !roles.some((role) => role.id === selectedRoleId)) {
      setSelectedRoleId(roles[0].id);
    }
  }, [roles, selectedRoleId]);

  const handleAddRole = () => {
    setEditingRoleId(null);
    setDialogOpen(true);
  };

  const handleEditRole = (role: CompanyRoleRes) => {
    setEditingRoleId(role.id);
    setDialogOpen(true);
  };

  const handleSelectRole = (role: CompanyRoleRes) => {
    setSelectedRoleId(role.id);
  };

  const invalidatePermissions = () => {
    queryClient.invalidateQueries({ queryKey: ["company-role-permissions"] });
  };

  const handleSubmitRole = (values: { name: string; description: string }) => {
    const formData = new FormData();
    formData.append("name", values.name);
    if (values.description) {
      formData.append("description", values.description);
    }

    if (editingRoleId) {
      formData.append("_method", "put");

      updateCompanyRoleZ.mutate(
        { id: editingRoleId, formData },
        {
          onSuccess: (res) => {
            setDialogOpen(false);
            setEditingRoleId(null);
            if (res?.result?.id) {
              setSelectedRoleId(res.result.id);
            }
            invalidatePermissions();
          },
          onError: invalidatePermissions,
        }
      );
    } else {
      createCompanyRoleZ.mutate(formData, {
        onSuccess: (res) => {
          setDialogOpen(false);
          if (res?.result?.id) {
            setSelectedRoleId(res.result.id);
          }
          invalidatePermissions();
        },
        onError: invalidatePermissions,
      });
    }
  };

  const togglePermission = (moduleKey: CompanyModuleType, permission: CompanyPermissionType) => {
    if (!selectedRole || isUpdatingPermissions) return;

    const optionsForModule = permissionMaps.byModule[moduleKey];
    if (!optionsForModule || optionsForModule.length === 0) return;

    const currentPermissionIds = selectedRole.permissionIds;
    const option = optionsForModule.find((item) => item.action === permission);
    if (!option) return;

    const moduleOptionIds = new Set(optionsForModule.map((item) => item.id));
    const hasPermission = currentPermissionIds.includes(option.id);

    let nextPermissionIds: string[];

    if (hasPermission) {
      nextPermissionIds = currentPermissionIds.filter((id) => id !== option.id);
      if (permission === "read") {
        nextPermissionIds = nextPermissionIds.filter((id) => !moduleOptionIds.has(id));
      }
    } else {
      nextPermissionIds = [...currentPermissionIds, option.id];
      if (permission !== "read") {
        const readOption = optionsForModule.find((item) => item.action === "read");
        if (readOption && !nextPermissionIds.includes(readOption.id)) {
          nextPermissionIds.push(readOption.id);
        }
      }
    }

    setRoles((prev) =>
      prev.map((role) => {
        if (role.id !== selectedRole.id) return role;

        const currentActions = new Set(role.uiPermissions[moduleKey] ?? []);

        if (hasPermission) {
          if (permission === "read") {
            currentActions.clear();
          } else {
            currentActions.delete(permission);
          }
        } else {
          currentActions.add(permission);
          if (permission !== "read") {
            currentActions.add("read");
          }
        }

        const nextActions = sortPermissions(Array.from(currentActions) as CompanyPermissionType[]);

        return {
          ...role,
          uiPermissions: {
            ...role.uiPermissions,
            [moduleKey]: nextActions,
          },
          permissionIds: ensureUnique(nextPermissionIds),
        };
      })
    );

    const formData = new FormData();
    formData.append("company_user_role_id", selectedRole.id);
    formData.append("role_id", selectedRole.id);
    ensureUnique(nextPermissionIds).forEach((id) => formData.append("permissions[]", id));

    updateCompanyRolePermissionsZ.mutate(formData, {
      onSettled: invalidatePermissions,
    });
  };

  const editingRole = editingRoleId ? roles.find((role) => role.id === editingRoleId) ?? null : null;
  const roleDialogDefaults = formatRoleDefaults(editingRole);

  const rolesForList: CompanyRoleRes[] = useMemo(
    () => roles.map(({ uiPermissions, permissionIds, ...rest }) => ({ ...rest })),
    [roles]
  );

  const selectedRoleForList: CompanyRoleRes | null = useMemo(() => {
    if (!selectedRole) return null;
    const { uiPermissions, permissionIds, ...rest } = selectedRole;
    return { ...rest };
  }, [selectedRole]);

  const selectedRoleForTable: CompanyRoleUi | null = useMemo(() => {
    if (!selectedRole) return null;
    const { uiPermissions, permissionIds, ...rest } = selectedRole;
    return {
      ...rest,
      permissions: uiPermissions,
    } as CompanyRoleUi;
  }, [selectedRole]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Rollen &amp; Rechten</CardTitle>
        <CardDescription>
          Beheer gebruikersrollen en bijbehorende rechten voor verschillende onderdelen van het systeem.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            Gegevens laden...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <RoleList
                roles={rolesForList}
                selectedRole={selectedRoleForList}
                onSelectRole={handleSelectRole}
                onEditRole={handleEditRole}
                onAddRole={handleAddRole}
              />
            </div>

            <div className="md:col-span-2">
              {selectedRole && selectedRoleForTable ? (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">{selectedRole.name} Rechten</h3>

                  <PermissionsTable
                    selectedRole={selectedRoleForTable}
                    onTogglePermission={togglePermission}
                    availablePermissions={availablePermissionsForUI}
                    disabled={isUpdatingPermissions}
                  />
                </div>
              ) : (
                <div className="flex items-center justify-center h-full border rounded-md p-8">
                  <div className="text-center">
                    <Shield className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                    <h3 className="text-lg font-medium">Selecteer een rol</h3>
                    <p className="text-muted-foreground">
                      Selecteer een rol aan de linkerkant om de rechten te bekijken en te bewerken.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>

      <RoleDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmitRole}
        editingRoleId={editingRoleId}
        defaultValues={roleDialogDefaults}
        isSubmitting={isSavingRole}
      />
    </Card>
  );
};
