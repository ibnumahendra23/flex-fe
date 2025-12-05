import React, { useEffect } from 'react';
import { Link, Outlet, useLocation, useMatches, useParams } from 'react-router-dom';
import { Logo } from "@/components/ui/logo";
// import LocalizationToggle from "@/components/ui/localization-toggle";
// import { useTranslation } from 'react-i18next';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Bell, ChevronRight, Menu, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MainFooter } from '@/components/layout/MainFooter';
import { useGetLead } from '@/zustand/hooks/useLead';
import { useCompanyStore } from '@/zustand/stores/companyStore';
import { useLeadStore } from '@/zustand/stores/leadStore';
import { cn } from '@/utils/format';

type Handle = {
    title?: string | (() => string);
    description?: string | (() => string);
};

const CustomerLayout: React.FC = () => {
    usePageTitle();
    const { id } = useParams<{ id: string }>();
    const location = useLocation();
    // const { t } = useTranslation();

    const matches = useMatches();
    const currentHandle = matches.find((match) => match.handle)?.handle as Handle;
    const resolveHandleValue = (value?: string | (() => string)) => typeof value === "function" ? value() : value || "";
    const titleKey = resolveHandleValue(currentHandle?.title || "login.text.title");
    const descriptionKey = resolveHandleValue(currentHandle?.description || "login.text.description");
    // <LocalizationToggle />

    const getLeadZ = useGetLead(id || "");
    const setCompany = useCompanyStore(s => s.setCompany);
    const setLead = useLeadStore(s => s.setLead);

    const navLinks = [
        { to: `/portal/${id}`, label: "Dashboard" },
        { to: `/portal/${id}/quotes`, label: "Offertes" },
        { to: `/portal/${id}/invoices`, label: "Facturen" },
        { to: `/portal/${id}/work-agreements`, label: "Werkzaamheden" },
    ];

    const isActive = (path: string) => {
        if (location.pathname === path) return true;
        // Only treat nested routes as active for non-root links
        if (path !== `/portal/${id}` && location.pathname.startsWith(`${path}/`)) return true;
        return false;
    };

    useEffect(() => {
        if (getLeadZ.isSuccess) {
            setCompany(getLeadZ.data?.result?.company);
            setLead(getLeadZ.data?.result);
        }
    }, [getLeadZ.isSuccess, getLeadZ.data, setCompany, setLead]);

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            {/* Header */}
            <header className="border-b shadow-sm bg-white sticky top-0 z-10">
                <div className="container mx-auto max-w-6xl px-4">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center">
                            <Logo />
                            <nav className="hidden md:flex ml-8 space-x-6">
                                {navLinks.map((item) => (
                                    <Link
                                        key={item.to}
                                        to={item.to}
                                        className={cn(
                                            "text-sm font-medium transition-colors pb-1 border-b-2 border-transparent",
                                            isActive(item.to)
                                                ? "text-primary border-primary"
                                                : "text-gray-700 hover:text-primary"
                                        )}
                                    >
                                        {item.label}
                                    </Link>
                                ))}
                            </nav>
                        </div>
                        <div className="flex items-center space-x-4">
                            <button className="text-gray-500 hover:text-primary transition-colors">
                                <Bell className="h-5 w-5" />
                            </button>
                            <div className="hidden md:flex items-center">
                                <Button variant="ghost" className="gap-2">
                                    <User className="h-4 w-4" />
                                    <span>Mijn Account</span>
                                </Button>
                            </div>
                            <Button variant="ghost" className="md:hidden">
                                <Menu className="h-5 w-5" />
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Hero Section - More modern with better spacing and gradient */}
            <div className="bg-gradient-to-r from-primary/20 via-primary/10 to-primary/5 border-b shadow-sm">
                <div className="container mx-auto max-w-6xl px-4 py-8 md:py-12">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                        <div>
                            <h1 className="text-2xl md:text-3xl font-bold text-primary">
                                {titleKey}
                            </h1>
                            {titleKey !== "Klantportaal" ? (
                                <p className="text-muted-foreground mt-2 max-w-xl">
                                    {descriptionKey || "Welkom bij uw klantportaal, hier kunt u uw offertes bekijken en beheren."}
                                </p>
                            ) : (
                                <p className="text-muted-foreground mt-2 max-w-xl">
                                    Welkom {getLeadZ.data?.result.name}, hier kunt u uw offertes, facturen en werkovereenkomsten bekijken en beheren.
                                </p>
                            )}
                        </div>
                        <div className="flex items-center mt-4 md:mt-0 text-sm text-muted-foreground">
                            {titleKey !== "Klantportaal" ? (
                                <>
                                    <Link to={`/portal/${id}`}
                                        className="hover:text-primary transition-colors">Dashboard</Link>
                                    <ChevronRight className="h-4 w-4 mx-1" />
                                    <span className="text-primary font-medium">{titleKey}</span>
                                </>
                            ) : (
                                <span className="text-primary font-medium">Dashboard</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content - Better background and container */}
            <main className="flex-1 py-8">
                <div className="container mx-auto max-w-6xl px-4">
                    <Outlet />
                </div>
            </main>

            {/* Footer */}
            <MainFooter />
        </div>
    );
};

export default CustomerLayout;
