import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useIsMobile } from '@/hooks/use-mobile';
import QuickActions from '@/components/layout/QuickActions';
import { CreditCardIcon, MailOpenIcon, Menu } from "lucide-react";
import { Sidebar } from '@/components/layout/Sidebar';
import VerifyEmailDialog from '@/components/settings/email/VerifyEmailDialog';
import { useRequestEmailVerificationMyProfile, useVerifyEmailMyProfile } from '@/zustand/hooks/useProfile';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useProfileStore } from '@/zustand/stores/profileStore';
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import LocalizationToggle from '@/components/ui/localization-toggle';
import { NotificationsPopover } from '@/components/layout/quick-actions/NotificationsPopover';
import { UserMenu } from '@/components/layout/quick-actions/UserMenu';
import { TooltipProvider } from '@/components/ui/tooltip';

const EmployeeSalesLayout: React.FC = () => {
    return (
        <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
            <div className="flex items-center justify-between py-2 px-[24px] top-0 z-50 fixed w-full bg-white border-b lg:hidden">
                <Sheet>
                    <SheetTrigger asChild>
                        <button
                            type="button"
                            className="inline-flex items-center p-2 text-sm text-muted-foreground rounded-md shadow-sm"
                        >
                            <span className="sr-only">Open sidebar</span>
                            <Menu className="h-5 w-5" aria-hidden="true" />
                        </button>
                    </SheetTrigger>
                    <SheetContent side="left" className="p-0 w-full max-w-xs sm:max-w-sm overflow-y-auto !border-none">
                        <Sidebar />
                    </SheetContent>
                </Sheet>

                <TooltipProvider>
                    <div className="flex items-center gap-1 md:gap-3">
                        {/* <SearchBox /> */}
                        <LocalizationToggle isDashboard />
                        <NotificationsPopover />
                        <UserMenu />
                    </div>
                </TooltipProvider>

            </div>

            <div className="flex min-h-screen pt-10 lg:pt-0 lg:pl-[248px]">
                <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:w-[248px] lg:border-none lg:bg-sidebar lg:overflow-y-auto">
                    <Sidebar />
                </aside>

                <div className="flex-1 min-h-screen flex flex-col">
                    <div className='hidden lg:block'>
                        <QuickActions />
                    </div>
                    <main className="flex-1 overflow-y-auto pt-4 lg:pt-0 px-[24px] lg:px-0">
                        <Outlet />
                    </main>
                </div>
            </div>

        </div>
    );
};

export default EmployeeSalesLayout;
