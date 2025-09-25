
import { LucideIcon } from "lucide-react";
import { RoleContext } from "./roleT";

export interface NavItem {
  name: string;
  href: string;
  icon?: LucideIcon;  // Make the icon property optional
  children?: NavItem[];
  allow?: (ctx: RoleContext) => boolean;  // return true to show

}
