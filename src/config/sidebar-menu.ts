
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
    ],
  },
  { name: "Instellingen", href: "/settings", icon: Settings },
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
];

export const employeeSalesMenu: NavItem[] = [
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
    ],
  },
  { name: "Instellingen", href: "/settings", icon: Settings },
];

export const employeeAdministratorMenu: NavItem[] = [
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
    ],
  },
  { name: "Instellingen", href: "/settings", icon: Settings },
];
