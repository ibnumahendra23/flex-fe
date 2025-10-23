import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
// import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { useIsMobile } from '@/hooks/use-mobile';
import { Sidebar } from '@/components/layout/Sidebar';
import QuickActions from '@/components/layout/QuickActions';
// import { SidebarMobileNav } from '@/components/layout/SidebarMobileNav';

const AdminLayout: React.FC = () => {
    const detectedMobile = useIsMobile();
    const isMobile = detectedMobile ?? (typeof window !== "undefined" ? window.innerWidth < 640 : false);

    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* {isMobile && ( */}
            <Sheet>
                <SheetTrigger asChild>
                    <button
                        type="button"
                        className="inline-flex items-center p-2 m-3 text-sm text-muted-foreground rounded-md border bg-background shadow-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 lg:hidden"
                    >
                        <span className="sr-only">Open sidebar</span>
                        <Menu className="h-5 w-5" aria-hidden="true" />
                    </button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-full max-w-xs sm:max-w-sm overflow-y-auto border-r">
                    <Sidebar />
                </SheetContent>
            </Sheet>
            {/* )} */}

            <div className="flex min-h-screen lg:pl-72">
                <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:w-72 lg:border-r lg:bg-sidebar lg:overflow-y-auto">
                    <Sidebar />
                </aside>

                <div className="flex-1 flex flex-col min-h-screen">
                    <QuickActions />
                    <main className="flex-1 overflow-y-auto pt-4 lg:pt-0 px-3 lg:px-0">
                        <Outlet />
                    </main>
                </div>
            </div>
        </div>
    );
};

export default AdminLayout;
