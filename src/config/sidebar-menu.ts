
import { NavItem } from "@/zustand/types/navigationT";
import {
  Home,
  Users,
  Calendar,
  Package,
  Settings,
  Briefcase,
  // Shield,
  // Calculator,
  Receipt,
  Book,
  CreditCard,
  HeadphonesIcon,
  MessageSquare,
} from "lucide-react";



export const companyMenu: NavItem[] = [
  {
    name: "Dashboard",
    href: "/",
    icon: Home,
  },
  {
    name: "Leads",
    href: "/leads",
    icon: Users,
    allow: (ctx) => ctx.has_verified_email
  },

  {
    name: "Pijplijn",
    href: "/pipeline",
    icon: Package,
    allow: (ctx) => ctx.has_verified_email
  },

  {
    name: "Planning",
    href: "#",
    icon: Calendar,
    allow: (ctx) => ctx.has_verified_email,
    children: [
      { name: "Agenda", href: "/appointments" },
      { name: "Dag planning", href: "/employee/planning" },
      { name: "Werknemers", href: "/employees" },
    ],
  },
  {
    name: "Verkoop",
    href: "#",
    icon: Receipt,
    allow: (ctx) => ctx.has_verified_email,
    children: [
      { name: "Offertes", href: "/quotes" },
      { name: "Werkovereenkomsten", href: "/work-agreements" },
      { name: "Facturen", href: "/invoices" },
      { name: "Kosten", href: "/expenses" },
      { name: "Producten", href: "/products" },
    ],
  },
  {
    name: "Projecten",
    href: "#",
    icon: Briefcase,
    allow: (ctx) => ctx.has_verified_email,
    children: [
      { name: "Projecten", href: "/projects" },
      { name: "Calculator", href: "/calculator" },
    ],
  },
  { name: "Partners", href: "/partners", icon: Briefcase },
  {
    name: "Hulp",
    href: "#",
    icon: Book,
    children: [
      { name: "FAQ", href: "/faq" },
      { name: "Support", href: "/support" },
      { name: "Request Idee", href: "/requests" },
      // { name: "Kennisbank", href: "/knowledge-base" },
      // { name: "Community", href: "/community" },
    ],
  },
  { name: "Instellingen", href: "/settings", icon: Settings },
  // { name: "Admin Dashboard", href: "/admin", icon: Shield },
];


export const adminMenu: NavItem[] = [
  { name: "Overzicht", href: "/overview", icon: Home },
  { name: "Leden", href: "/members", icon: Users },
  { name: "Abonnementen", href: "/subscriptions", icon: CreditCard },
  { name: "Pakketten", href: "/packages", icon: Package },
  { name: "Kennisbank", href: "/knowledge-base", icon: Book },
  { name: "Partners", href: "/partners-overview", icon: Briefcase },
  { name: "Support", href: "/support-overview", icon: HeadphonesIcon },
  { name: "Feature Requests", href: "/feature-requests", icon: MessageSquare },
  // { name: "Community", href: "/admin/community", icon: MessageSquare },
  // { name: "Facturatie", href: "/billing", icon: Receipt },
  // { name: "Financiën", href: "/finance", icon: Calculator },
  // { name: "Instellingen", href: "/settings", icon: Settings },
];

export const employeeMenu: NavItem[] = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Mijn Planning", href: "/planning", icon: Calendar },
  { name: "Mijn Taken", href: "/tasks", icon: Briefcase },
  { name: "Mijn Werkuren", href: "/work-hours", icon: Users },
  { name: "Instellingen", href: "/settings", icon: Settings },
];