// src/router.tsx
import { AdminKnowledgeBaseManagement } from '@/components/admin/AdminKnowledgeBaseManagement';

import Appointments from '@/pages/Appointments';
import ForgotPassword from '@/pages/auth/ForgotPassword';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';


import CalculatorDetail from '@/pages/CalculatorDetail';
import Community from '@/pages/Community';
// import AdminDashboard from '@/pages/admin/AdminDashboard';
// import CustomerDashboard from '@/pages/CustomerDashboard';
// import CustomerPortalWorkOrder from '@/pages/CustomerPortalWorkOrder';
import CustomerPortal from '@/pages/CustomerPortal';
import CustomerPortalInvoice from '@/pages/CustomerPortalInvoice';
import CustomerPortalQuote from '@/pages/CustomerPortalQuote';
import CustomerPortalWorkAgreement from '@/pages/CustomerPortalWorkAgreement';
import EmployeeManagement from '@/pages/EmployeeManagement';
import EmployeePlanning from '@/pages/EmployeePlanning';
import EmployeeSchedule from '@/pages/EmployeeSchedule';
import ExpenseDetail from '@/pages/ExpenseDetail';
import Expenses from '@/pages/Expenses';
import FAQ from '@/pages/FAQ';
import Index from '@/pages/Index';
import InvoiceEdit from '@/pages/InvoiceEdit';
import Invoices from '@/pages/Invoices';
import KnowledgeBase from '@/pages/KnowledgeBase';
import Landing from '@/pages/Landing';
import LeadDetails from '@/pages/LeadDetails';
import Leads from '@/pages/Leads';
import NotFound from '@/pages/NotFound';
import Partners from '@/pages/Partners';
import Pipeline from '@/pages/Pipeline';
import Pricing from '@/pages/Pricing';
import Products from '@/pages/Products';
import ProjectDetail from '@/pages/ProjectDetail';
import Projects from '@/pages/Projects';
import QuoteEdit from '@/pages/QuoteEdit';
import Quotes from '@/pages/Quotes';
import ReputationManagement from '@/pages/ReputationManagement';
import Requests from '@/pages/Requests';
import Support from '@/pages/Support';
import SupportTicketDetailPage from '@/pages/SupportTicketDetailPage';
import WorkAgreementDetail from '@/pages/WorkAgreementDetail';
import WorkAgreementEdit from '@/pages/WorkAgreementEdit';
import WorkAgreements from '@/pages/WorkAgreements';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import RegisterSuccessfully from '@/pages/auth/RegisterSuccessfully';
import Calculator from '@/pages/Calculator';
import Settings from '@/pages/Settings';

import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import CompanyCreateFullPage from '@/components/company/CompanyCreateFullPage';
import PaymentConfirm from '@/pages/payment/PaymentConfirm';
import i18n from '@/lib/i18n';
import RegisterEmployee from '@/pages/auth/RegisterEmployee';
import ForgotPasswordSuccessfully from '@/pages/auth/ForgotPasswordSuccessfully';
import ResetPassword from '@/pages/auth/ResetPassword';
import ResetPasswordSuccessfully from '@/pages/auth/ResetPasswordSuccessfully';
import QuoteDetail from '@/pages/QuoteDetail';
import ExpenseEdit from '@/pages/ExpenseEdit';
import AppointmentDetail from '@/components/appointments/components/AppointmentDetail';
import CustomerLayout from '@/layouts/CustomerLayout';
import CustomerPortalQuoteDetail from '@/pages/CustomerPortalQuoteDetail';
import InvoiceDetail from '@/pages/InvoiceDetail';
import CustomerPortalWorkAgreementDetail from '@/pages/CustomerPortalWorkAgreementDetail';
import CustomerPortalInvoiceDetail from '@/pages/CustomerPortalInvoiceDetail';
import CalculatorEdit from '@/pages/CalculatorEdit';
import AdminOverview from '@/components/admin/AdminOverview';
// import { AdminCommunityManagement } from '@/components/admin/AdminCommunityManagement';
import { AdminMembersManagement } from '@/components/admin/AdminMembersManagement';
import { AdminPackageManagement } from '@/components/admin/AdminPackageManagement';
import { AdminPartnersManagement } from '@/components/admin/AdminPartnersManagement';
import { AdminSubscriptionOverview } from '@/components/admin/AdminSubscriptionOverview';
import { AdminSupportManagement } from '@/components/admin/AdminSupportManagement';
// import { AdminCommunity } from '@/components/admin/AdminCommunity';
import { AdminSupportDetail } from '@/components/admin/AdminSupportDetail';
import CompanyLayout from '@/layouts/CompanyLayout';
import AdminLayout from '@/layouts/AdminLayout';
import { ProtectedRoute } from './lib/ProtectedRoute';
import AuthBootstrap from './lib/AuthBootstrap';
import EmployeeAdministratorLayout from '@/layouts/EmployeeAdministratorLayout';
import EmployeeSalesLayout from '@/layouts/EmployeeSalesLayout';
import EmployeeAdministratorDashboard from '@/pages/employee/EmployeeAdministratorDashboard';
import EmployeeSalesDashboard from '@/pages/employee/EmployeeSalesDashboard';
import { AdminFeatureRequestManagement } from '@/components/admin/AdminFeatureRequestManagement';
import { AdminFeatureRequestDetail } from '@/components/admin/AdminFeatureRequestDetail';

const baseRouter = createBrowserRouter([
    {
        path: "/",
        element: <ProtectedRoute />,
        children: [
            {
                element: <AuthBootstrap />,
                children: [
                    {
                        path: 'company/setup',
                        element: <ProtectedRoute allow={['3']} />,
                        children: [
                            { index: true, element: <CompanyCreateFullPage />, handle: { title: 'Create Company' } },
                        ],
                    },
                    {
                        element: <ProtectedRoute allow={['2']} />,
                        children: [
                            {
                                element: <CompanyLayout />,
                                children: [
                                    { index: true, element: <Index />, handle: { title: "Dashboard" } },
                                    { path: "leads", element: <Leads />, handle: { title: "Leads" } },
                                    { path: "lead/:id", element: <LeadDetails />, handle: { title: "Lead Details" } },
                                    { path: "appointments", element: <Appointments />, handle: { title: "Appointments" } },
                                    { path: "appointments/:date", element: <AppointmentDetail />, handle: { title: "Appointment Detail" } },
                                    { path: "projects", element: <Projects />, handle: { title: "Projects" } },
                                    { path: "projects/:id", element: <ProjectDetail />, handle: { title: "Project Detail" } },
                                    { path: "calculator", element: <Calculator />, handle: { title: "Calculator" } },
                                    { path: "calculator/create", element: <CalculatorEdit />, handle: { title: "Calculator Detail" } },
                                    { path: "calculator/edit/:id", element: <CalculatorEdit />, handle: { title: "Calculator Detail" } },
                                    { path: "calculator/:id", element: <CalculatorDetail />, handle: { title: "Calculator Detail" } },
                                    { path: "quotes", element: <Quotes />, handle: { title: "Quotes" } },
                                    { path: "quotes/create", element: <QuoteEdit />, handle: { title: "Create Quote" } },
                                    { path: "quotes/edit/:id", element: <QuoteEdit />, handle: { title: "Edit Quote" } },
                                    { path: "quotes/:id", element: <QuoteDetail />, handle: { title: "Quote Detail" } },
                                    { path: "work-agreements", element: <WorkAgreements />, handle: { title: "Work Agreements" } },
                                    { path: "work-agreements/create", element: <WorkAgreementEdit />, handle: { title: "Create Work Agreement" } },
                                    { path: "work-agreements/edit/:id", element: <WorkAgreementEdit />, handle: { title: "Edit Work Agreement" } },
                                    { path: "work-agreements/:id", element: <WorkAgreementDetail />, handle: { title: "Work Agreement Detail" } },
                                    { path: "invoices", element: <Invoices />, handle: { title: "Invoices" } },
                                    { path: "invoices/create", element: <InvoiceEdit />, handle: { title: "Create Invoice" } },
                                    { path: "invoices/edit/:id", element: <InvoiceEdit />, handle: { title: "Edit Invoice" } },
                                    { path: "invoices/:id", element: <InvoiceDetail />, handle: { title: "Invoice Detail" } },
                                    { path: "expenses", element: <Expenses />, handle: { title: "Expenses" } },
                                    { path: "expenses/:id", element: <ExpenseDetail />, handle: { title: "Expense Detail" } },
                                    { path: "expenses/create", element: <ExpenseEdit />, handle: { title: "Expense Detail" } },
                                    { path: "expenses/edit/:id", element: <ExpenseEdit />, handle: { title: "Expense Detail" } },
                                    { path: "products", element: <Products />, handle: { title: "Products" } },
                                    { path: "partners", element: <Partners />, handle: { title: "Partners" } },
                                    { path: "settings", element: <Settings />, handle: { title: "Settings" } },
                                    { path: "pipeline", element: <Pipeline />, handle: { title: "Pipeline" } },
                                    { path: "requests", element: <Requests />, handle: { title: "Requests" } },
                                    { path: "employee/planning", element: <EmployeePlanning />, handle: { title: "Employee Planning" } },
                                    { path: "employees", element: <EmployeeManagement />, handle: { title: "Employees" } },
                                    { path: "employees/schedule", element: <EmployeeSchedule />, handle: { title: "Employee Schedule" } },
                                    { path: "reputation", element: <ReputationManagement />, handle: { title: "Reputation Management" } },
                                    { path: "support", element: <Support />, handle: { title: "Support" } },
                                    { path: "support/:id", element: <SupportTicketDetailPage />, handle: { title: "Support Detail" } },
                                    { path: "faq", element: <FAQ />, handle: { title: "FAQ" } },
                                    { path: 'payment/confirm', element: <PaymentConfirm />, handle: { title: "Payment Confirmation" } },
                                    // { path: "community", element: <Community />, handle: { title: "Community" } },
                                    // { path: "knowledge-base", element: <KnowledgeBase />, handle: { title: "Knowledge Base" } },
                                ],
                            },
                        ],
                    },
                    {
                        element: <ProtectedRoute allow={['1']} />,
                        children: [
                            {
                                element: <AdminLayout />,
                                children: [
                                    { path: "overview", element: <AdminOverview />, handle: { title: "Admin Overview" } },
                                    { path: "members", element: <AdminMembersManagement />, handle: { title: "Admin Members" } },
                                    { path: "subscriptions", element: <AdminSubscriptionOverview />, handle: { title: "Admin Subscriptions" } },
                                    { path: "packages", element: <AdminPackageManagement />, handle: { title: "Admin Packages" } },
                                    { path: "knowledge-base", element: <AdminKnowledgeBaseManagement />, handle: { title: "Admin Knowledge Base" } },
                                    { path: "partners-overview", element: <AdminPartnersManagement />, handle: { title: "Admin Partners" } },
                                    { path: "support-overview", element: <AdminSupportManagement />, handle: { title: "Admin Support" } },
                                    { path: "support-overview/:id", element: <AdminSupportDetail />, handle: { title: "Admin Support" } },
                                    { path: "feature-requests", element: <AdminFeatureRequestManagement />, handle: { title: "Admin Feature Requests" } },
                                    { path: "feature-requests/:id", element: <AdminFeatureRequestDetail />, handle: { title: "Admin Feature Request Detail" } },
                                    // { index: true, element: <AdminDashboard />, handle: { title: "Admin Dashboard" } },
                                    // { path: "admin/community", element: <AdminCommunityManagement />, handle: { title: "Admin Community" } },
                                    // { path: "admin/community", element: <AdminCommunity />, handle: { title: "Admin Community" } },
                                ],
                            },
                        ]
                    },
                    {
                        path: 'employee/administrator',
                        element: <ProtectedRoute allow={['4']} />,
                        children: [
                            {
                                element: <EmployeeAdministratorLayout />,
                                children: [
                                    { index: true, element: <EmployeeAdministratorDashboard />, handle: { title: 'Administrator' } },
                                    { path: "leads", element: <Leads />, handle: { title: "Leads" } },
                                    { path: "lead/:id", element: <LeadDetails />, handle: { title: "Lead Details" } },
                                    { path: "appointments", element: <Appointments />, handle: { title: "Appointments" } },
                                    { path: "appointments/:date", element: <AppointmentDetail />, handle: { title: "Appointment Detail" } },
                                    { path: "projects", element: <Projects />, handle: { title: "Projects" } },
                                    { path: "projects/:id", element: <ProjectDetail />, handle: { title: "Project Detail" } },
                                    { path: "calculator", element: <Calculator />, handle: { title: "Calculator" } },
                                    { path: "calculator/create", element: <CalculatorEdit />, handle: { title: "Calculator Detail" } },
                                    { path: "calculator/edit/:id", element: <CalculatorEdit />, handle: { title: "Calculator Detail" } },
                                    { path: "calculator/:id", element: <CalculatorDetail />, handle: { title: "Calculator Detail" } },
                                    { path: "quotes", element: <Quotes />, handle: { title: "Quotes" } },
                                    { path: "quotes/create", element: <QuoteEdit />, handle: { title: "Create Quote" } },
                                    { path: "quotes/edit/:id", element: <QuoteEdit />, handle: { title: "Edit Quote" } },
                                    { path: "quotes/:id", element: <QuoteDetail />, handle: { title: "Quote Detail" } },
                                    { path: "work-agreements", element: <WorkAgreements />, handle: { title: "Work Agreements" } },
                                    { path: "work-agreements/create", element: <WorkAgreementEdit />, handle: { title: "Create Work Agreement" } },
                                    { path: "work-agreements/edit/:id", element: <WorkAgreementEdit />, handle: { title: "Edit Work Agreement" } },
                                    { path: "work-agreements/:id", element: <WorkAgreementDetail />, handle: { title: "Work Agreement Detail" } },
                                    { path: "invoices", element: <Invoices />, handle: { title: "Invoices" } },
                                    { path: "invoices/create", element: <InvoiceEdit />, handle: { title: "Create Invoice" } },
                                    { path: "invoices/edit/:id", element: <InvoiceEdit />, handle: { title: "Edit Invoice" } },
                                    { path: "invoices/:id", element: <InvoiceDetail />, handle: { title: "Invoice Detail" } },
                                    { path: "expenses", element: <Expenses />, handle: { title: "Expenses" } },
                                    { path: "expenses/:id", element: <ExpenseDetail />, handle: { title: "Expense Detail" } },
                                    { path: "expenses/create", element: <ExpenseEdit />, handle: { title: "Expense Detail" } },
                                    { path: "expenses/edit/:id", element: <ExpenseEdit />, handle: { title: "Expense Detail" } },
                                    { path: "products", element: <Products />, handle: { title: "Products" } },
                                    { path: "partners", element: <Partners />, handle: { title: "Partners" } },
                                    { path: "settings", element: <Settings />, handle: { title: "Settings" } },
                                    { path: "pipeline", element: <Pipeline />, handle: { title: "Pipeline" } },
                                    { path: "requests", element: <Requests />, handle: { title: "Requests" } },
                                    { path: "employee/planning", element: <EmployeePlanning />, handle: { title: "Employee Planning" } },
                                    { path: "employees", element: <EmployeeManagement />, handle: { title: "Employees" } },
                                    { path: "employees/schedule", element: <EmployeeSchedule />, handle: { title: "Employee Schedule" } },
                                    { path: "reputation", element: <ReputationManagement />, handle: { title: "Reputation Management" } },
                                    { path: "support", element: <Support />, handle: { title: "Support" } },
                                    { path: "support/:id", element: <SupportTicketDetailPage />, handle: { title: "Support Detail" } },
                                    { path: "faq", element: <FAQ />, handle: { title: "FAQ" } },
                                ]
                            }
                        ]
                    },
                    {
                        path: 'employee/sales',
                        element: <ProtectedRoute allow={['5']} />,
                        children: [
                            {
                                element: <EmployeeSalesLayout />,
                                children: [
                                    { index: true, element: <EmployeeSalesDashboard />, handle: { title: 'Sales' } },
                                    { path: "leads", element: <Leads />, handle: { title: "Leads" } },
                                    { path: "lead/:id", element: <LeadDetails />, handle: { title: "Lead Details" } },
                                    { path: "appointments", element: <Appointments />, handle: { title: "Appointments" } },
                                    { path: "appointments/:date", element: <AppointmentDetail />, handle: { title: "Appointment Detail" } },
                                    { path: "projects", element: <Projects />, handle: { title: "Projects" } },
                                    { path: "projects/:id", element: <ProjectDetail />, handle: { title: "Project Detail" } },
                                    { path: "calculator", element: <Calculator />, handle: { title: "Calculator" } },
                                    { path: "calculator/create", element: <CalculatorEdit />, handle: { title: "Calculator Detail" } },
                                    { path: "calculator/edit/:id", element: <CalculatorEdit />, handle: { title: "Calculator Detail" } },
                                    { path: "calculator/:id", element: <CalculatorDetail />, handle: { title: "Calculator Detail" } },
                                    { path: "quotes", element: <Quotes />, handle: { title: "Quotes" } },
                                    { path: "quotes/create", element: <QuoteEdit />, handle: { title: "Create Quote" } },
                                    { path: "quotes/edit/:id", element: <QuoteEdit />, handle: { title: "Edit Quote" } },
                                    { path: "quotes/:id", element: <QuoteDetail />, handle: { title: "Quote Detail" } },
                                    { path: "work-agreements", element: <WorkAgreements />, handle: { title: "Work Agreements" } },
                                    { path: "work-agreements/create", element: <WorkAgreementEdit />, handle: { title: "Create Work Agreement" } },
                                    { path: "work-agreements/edit/:id", element: <WorkAgreementEdit />, handle: { title: "Edit Work Agreement" } },
                                    { path: "work-agreements/:id", element: <WorkAgreementDetail />, handle: { title: "Work Agreement Detail" } },
                                    { path: "invoices", element: <Invoices />, handle: { title: "Invoices" } },
                                    { path: "invoices/create", element: <InvoiceEdit />, handle: { title: "Create Invoice" } },
                                    { path: "invoices/edit/:id", element: <InvoiceEdit />, handle: { title: "Edit Invoice" } },
                                    { path: "invoices/:id", element: <InvoiceDetail />, handle: { title: "Invoice Detail" } },
                                    { path: "expenses", element: <Expenses />, handle: { title: "Expenses" } },
                                    { path: "expenses/:id", element: <ExpenseDetail />, handle: { title: "Expense Detail" } },
                                    { path: "expenses/create", element: <ExpenseEdit />, handle: { title: "Expense Detail" } },
                                    { path: "expenses/edit/:id", element: <ExpenseEdit />, handle: { title: "Expense Detail" } },
                                    { path: "products", element: <Products />, handle: { title: "Products" } },
                                    { path: "partners", element: <Partners />, handle: { title: "Partners" } },
                                    { path: "settings", element: <Settings />, handle: { title: "Settings" } },
                                    { path: "pipeline", element: <Pipeline />, handle: { title: "Pipeline" } },
                                    { path: "requests", element: <Requests />, handle: { title: "Requests" } },
                                    { path: "employee/planning", element: <EmployeePlanning />, handle: { title: "Employee Planning" } },
                                    { path: "employees", element: <EmployeeManagement />, handle: { title: "Employees" } },
                                    { path: "employees/schedule", element: <EmployeeSchedule />, handle: { title: "Employee Schedule" } },
                                    { path: "reputation", element: <ReputationManagement />, handle: { title: "Reputation Management" } },
                                    { path: "support", element: <Support />, handle: { title: "Support" } },
                                    { path: "support/:id", element: <SupportTicketDetailPage />, handle: { title: "Support Detail" } },
                                    { path: "faq", element: <FAQ />, handle: { title: "FAQ" } },
                                ]
                            }
                        ]
                    },
                ]
            },
        ]
    },
    {
        path: "/",
        element: <AuthLayout />,
        children: [
            {
                index: true,
                element: <Navigate to="/login" replace />
            },
            {
                path: "login",
                element: <Login />,
                handle: {
                    title: () => i18n.t("login.text.title"),
                    description: () => i18n.t("login.text.description"),
                },
            },
            {
                path: "register",
                element: <Register />,
                handle: {
                    title: () => i18n.t("register.text.title"),
                    description: () => i18n.t("register.text.description"),
                },
            },
            {
                path: "register/employee",
                element: <RegisterEmployee />,
                handle: {
                    title: () => i18n.t("registerEmployee.text.title"),
                    description: () => i18n.t("registerEmployee.text.description"),
                },
            },
            {
                path: "register/success",
                element: <RegisterSuccessfully />,
                handle: {
                    title: () => i18n.t("registerSuccessfully.text.title"),
                    description: () => i18n.t("registerSuccessfully.text.description"),
                },
            },
            {
                path: "forgot-password",
                element: <ForgotPassword />,
                handle: {
                    title: () => i18n.t("forgotPassword.text.title"),
                    description: () => i18n.t("forgotPassword.text.description"),
                },
            },
            {
                path: "forgot-password/success",
                element: <ForgotPasswordSuccessfully />,
                handle: {
                    title: () => i18n.t("forgotPasswordSuccessfully.text.title"),
                    description: () => i18n.t("forgotPasswordSuccessfully.text.description"),
                },
            },
            {
                path: "reset-password",
                element: <ResetPassword />,
                handle: {
                    title: () => i18n.t("resetPassword.text.title"),
                    description: () => i18n.t("resetPassword.text.description"),
                },
            },
            {
                path: "reset-password/success",
                element: <ResetPasswordSuccessfully />,
                handle: {
                    title: () => i18n.t("resetPasswordSuccessfully.text.title"),
                    description: () => i18n.t("resetPasswordSuccessfully.text.description"),
                },
            }
        ],
    },
    {
        path: "/portal/:id",
        element: <CustomerLayout />,
        children: [
            {
                index: true,
                element: <CustomerPortal />,
                handle: {
                    title: () => "Customer Portal",
                    description: () => i18n.t("customerPortal.text.description"),
                }
            },
            // Quotation
            {
                path: "quotes",
                element: <CustomerPortalQuote />,
                handle: {
                    title: () => i18n.t("customerPortalQuote.text.title"),
                    description: () => i18n.t("customerPortalQuote.text.description"),
                }
            },
            {
                path: "quotes/:quoteId", element: <CustomerPortalQuoteDetail />,
                handle: {
                    title: () => i18n.t("customerPortalQuoteDetail.text.title"),
                    description: () => i18n.t("customerPortalQuoteDetail.text.description"),
                }
            },
            // Work Agreement
            {
                path: "work-agreements",
                element: <CustomerPortalWorkAgreement />,
                handle: {
                    title: () => i18n.t("customerPortalWorkAgreement.text.title"),
                    description: () => i18n.t("customerPortalWorkAgreement.text.description"),
                }
            },
            {
                path: "work-agreements/:agreementId", element: <CustomerPortalWorkAgreementDetail />,
                handle: {
                    title: () => i18n.t("customerPortalWorkAgreement.text.title"),
                    description: () => i18n.t("customerPortalWorkAgreement.text.description"),
                }
            },
            // Invoice
            {
                path: "invoices",
                element: <CustomerPortalInvoice />,
                handle: {
                    title: () => i18n.t("customerPortalInvoice.text.title"),
                    description: () => i18n.t("customerPortalInvoice.text.description"),
                }
            },
            {
                path: "invoices/:invoiceId", element: <CustomerPortalInvoiceDetail />,
                handle: {
                    title: () => i18n.t("customerPortalInvoice.text.title"),
                    description: () => i18n.t("customerPortalInvoice.text.description"),
                }
            },
            // {
            //     path: "work-orders/:id", element: <CustomerPortalWorkOrder />,
            //     handle: {
            //         title: () => i18n.t("customerPortalWorkOrder.text.title"),
            //         description: () => i18n.t("customerPortalWorkOrder.text.description"),
            //     }
            // },
            // {
            //     path: "dashboard", element: <CustomerDashboard />,
            //     handle: {
            //         title: () => i18n.t("customerDashboard.text.title")
            //     }
            // },
        ],
    },
    {
        path: "/pricing", element: <Pricing />,
        handle: {
            title: () => i18n.t("pricing.text.title")
        }
    },
    {
        path: "/landing", element: <Landing />,
        handle: {
            title: () => i18n.t("landing.text.title")
        }
    },
    {
        path: "*", element: <NotFound />,
        handle: {
            title: () => i18n.t("notFound.text.title")
        }
    },
    { path: "/403", element: <div>403</div>, handle: { title: "Geen toegang" } }
]);

export default baseRouter;
