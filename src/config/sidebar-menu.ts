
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
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method
  },

  {
    name: "Pijplijn",
    href: "/pipeline",
    icon: Package,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method
  },

  {
    name: "Planning",
    href: "#",
    icon: Calendar,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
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
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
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
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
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

export const employeeSalesMenu: NavItem[] = [
  {
    name: "Dashboard",
    href: "/employee/sales",
    icon: Home,
  },
  {
    name: "Leads",
    href: "/employee/sales/leads",
    icon: Users,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method
  },
  {
    name: "Pijplijn",
    href: "/employee/sales/pipeline",
    icon: Package,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method
  },
  {
    name: "Planning",
    href: "#",
    icon: Calendar,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
    children: [
      { name: "Agenda", href: "/employee/sales/appointments" },
      { name: "Dag planning", href: "/employee/sales/planning" },
    ],
  },
  {
    name: "Verkoop",
    href: "#",
    icon: Receipt,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
    children: [
      { name: "Offertes", href: "/employee/sales/quotes" },
      { name: "Werkovereenkomsten", href: "/employee/sales/work-agreements" },
      { name: "Facturen", href: "/employee/sales/invoices" },
      { name: "Kosten", href: "/employee/sales/expenses" },
      { name: "Producten", href: "/employee/sales/products" },
    ],
  },
  {
    name: "Projecten",
    href: "#",
    icon: Briefcase,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
    children: [
      { name: "Projecten", href: "/employee/sales/projects" },
      { name: "Calculator", href: "/employee/sales/calculator" },
    ],
  },
  { name: "Partners", href: "/employee/sales/partners", icon: Briefcase },
  {
    name: "Hulp",
    href: "#",
    icon: Book,
    children: [
      { name: "FAQ", href: "/employee/sales/faq" },
      { name: "Support", href: "/employee/sales/support" },
      { name: "Request Idee", href: "/employee/sales/requests" },
      { name: "Kennisbank", href: "/employee/sales/knowledge-base" },
      // { name: "Community", href: "/community" },
    ],
  },
  { name: "Instellingen", href: "/employee/sales/settings", icon: Settings },
];

export const employeeAdministratorMenu: NavItem[] = [
  {
    name: "Dashboard",
    href: "/employee/administrator",
    icon: Home,
  },
  {
    name: "Leads",
    href: "/employee/administrator/leads",
    icon: Users,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method
  },

  {
    name: "Pijplijn",
    href: "/employee/administrator/pipeline",
    icon: Package,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method
  },

  {
    name: "Planning",
    href: "#",
    icon: Calendar,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
    children: [
      { name: "Agenda", href: "/employee/administrator/appointments" },
      { name: "Dag planning", href: "/employee/administrator/planning" },
      { name: "Werknemers", href: "/employee/administrator/employees" },
    ],
  },
  {
    name: "Verkoop",
    href: "#",
    icon: Receipt,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
    children: [
      { name: "Offertes", href: "/employee/administrator/quotes" },
      { name: "Werkovereenkomsten", href: "/employee/administrator/work-agreements" },
      { name: "Facturen", href: "/employee/administrator/invoices" },
      { name: "Kosten", href: "/employee/administrator/expenses" },
      { name: "Producten", href: "/employee/administrator/products" },
    ],
  },
  {
    name: "Projecten",
    href: "#",
    icon: Briefcase,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
    children: [
      { name: "Projecten", href: "/employee/administrator/projects" },
      { name: "Calculator", href: "/employee/administrator/calculator" },
    ],
  },
  { name: "Partners", href: "/employee/administrator/partners", icon: Briefcase },
  {
    name: "Hulp",
    href: "#",
    icon: Book,
    children: [
      { name: "FAQ", href: "/employee/administrator/faq" },
      { name: "Support", href: "/employee/administrator/support" },
      { name: "Request Idee", href: "/employee/administrator/requests" },
      { name: "Kennisbank", href: "/employee/administrator/knowledge-base" },
      // { name: "Community", href: "/community" },
    ],
  },
  { name: "Instellingen", href: "/employee/administrator/settings", icon: Settings },
];  