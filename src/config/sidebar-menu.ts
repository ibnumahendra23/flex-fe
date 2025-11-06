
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
    permission: "leads",
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method
  },

  {
    name: "Pijplijn",
    href: "/pipeline",
    icon: Package,
    permission: "pipeline",
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method
  },

  {
    name: "Planning",
    href: "#",
    icon: Calendar,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
    children: [
      { name: "Agenda", href: "/appointments", permission: "planning.agenda" },
      { name: "Dag planning", href: "/employee/planning", permission: "planning.day_planning" },
      { name: "Werknemers", href: "/employees", permission: "settings.team" },
    ],
  },
  {
    name: "Verkoop",
    href: "#",
    icon: Receipt,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
    children: [
      { name: "Offertes", href: "/quotes", permission: "sale.quotation" },
      { name: "Werkovereenkomsten", href: "/work-agreements", permission: "sale.workagreement" },
      { name: "Facturen", href: "/invoices", permission: "sale.invoice" },
      { name: "Kosten", href: "/expenses", permission: "sale.expand" },
      { name: "Producten", href: "/products", permission: "sale.products" },
    ],
  },
  {
    name: "Projecten",
    href: "#",
    icon: Briefcase,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
    children: [
      { name: "Projecten", href: "/projects", permission: "project.project_overview" },
      { name: "Calculator", href: "/calculator", permission: "project.project_calculator" },
    ],
  },
  { name: "Partners", href: "/partners", icon: Briefcase },
  {
    name: "Hulp",
    href: "#",
    icon: Book,
    children: [
      { name: "FAQ", href: "/faq", permission: "help.faq" },
      { name: "Support", href: "/support", permission: "help.support" },
      { name: "Request Idee", href: "/requests", permission: "help.request_idea" },
    ],
  },
  { name: "Instellingen", href: "/settings", icon: Settings, permission: "settings.account" },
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
    permission: "leads",
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method
  },
  {
    name: "Pijplijn",
    href: "/pipeline",
    icon: Package,
    permission: "pipeline",
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method
  },
  {
    name: "Planning",
    href: "#",
    icon: Calendar,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
    children: [
      { name: "Agenda", href: "/appointments", permission: "planning.agenda" },
      { name: "Dag planning", href: "/employee/planning", permission: "planning.day_planning" },
    ],
  },
  {
    name: "Verkoop",
    href: "#",
    icon: Receipt,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
    children: [
      { name: "Offertes", href: "/quotes", permission: "sale.quotation" },
      { name: "Werkovereenkomsten", href: "/work-agreements", permission: "sale.workagreement" },
      { name: "Facturen", href: "/invoices", permission: "sale.invoice" },
      { name: "Kosten", href: "/expenses", permission: "sale.expand" },
      { name: "Producten", href: "/products", permission: "sale.products" },
    ],
  },
  {
    name: "Projecten",
    href: "#",
    icon: Briefcase,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
    children: [
      { name: "Projecten", href: "/projects", permission: "project.project_overview" },
      { name: "Calculator", href: "/calculator", permission: "project.project_calculator" },
    ],
  },
  { name: "Partners", href: "/partners", icon: Briefcase },
  {
    name: "Hulp",
    href: "#",
    icon: Book,
    children: [
      { name: "FAQ", href: "/faq", permission: "help.faq" },
      { name: "Support", href: "/support", permission: "help.support" },
      { name: "Request Idee", href: "/requests", permission: "help.request_idea" },
    ],
  },
  { name: "Instellingen", href: "/settings", icon: Settings, permission: "settings.account" },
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
    permission: "leads",
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method
  },

  {
    name: "Pijplijn",
    href: "/pipeline",
    icon: Package,
    permission: "pipeline",
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method
  },

  {
    name: "Planning",
    href: "#",
    icon: Calendar,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
    children: [
      { name: "Agenda", href: "/appointments", permission: "planning.agenda" },
      { name: "Dag planning", href: "/employee/planning", permission: "planning.day_planning" },
      { name: "Werknemers", href: "/employees", permission: "settings.team" },
    ],
  },
  {
    name: "Verkoop",
    href: "#",
    icon: Receipt,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
    children: [
      { name: "Offertes", href: "/quotes", permission: "sale.quotation" },
      { name: "Werkovereenkomsten", href: "/work-agreements", permission: "sale.workagreement" },
      { name: "Facturen", href: "/invoices", permission: "sale.invoice" },
      { name: "Kosten", href: "/expenses", permission: "sale.expand" },
      { name: "Producten", href: "/products", permission: "sale.products" },
    ],
  },
  {
    name: "Projecten",
    href: "#",
    icon: Briefcase,
    allow: (ctx) => ctx.has_verified_email && ctx.has_payment_method,
    children: [
      { name: "Projecten", href: "/projects", permission: "project.project_overview" },
      { name: "Calculator", href: "/calculator", permission: "project.project_calculator" },
    ],
  },
  { name: "Partners", href: "/partners", icon: Briefcase },
  {
    name: "Hulp",
    href: "#",
    icon: Book,
    children: [
      { name: "FAQ", href: "/faq", permission: "help.faq" },
      { name: "Support", href: "/support", permission: "help.support" },
      { name: "Request Idee", href: "/requests", permission: "help.request_idea" },
    ],
  },
  { name: "Instellingen", href: "/settings", icon: Settings, permission: "settings.account" },
];
