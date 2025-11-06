
import { LucideIcon } from "lucide-react";
import { RolePermissions } from "./roleT";
import { PermissionConfig } from "@/utils/permissions";
// import { RoleContext } from "./roleT";

export interface NavItem {
  name: string;
  href: string;
  icon?: LucideIcon;  // Make the icon property optional
  children?: NavItem[];
  permission?: PermissionConfig;
  allow?: (ctx: RolePermissions) => boolean;  // return true to show

}
