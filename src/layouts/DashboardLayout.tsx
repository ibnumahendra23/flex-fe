import React, { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';
import Loader from '@/components/ui/loader';
import { useShowMyProfile } from '@/zustand/hooks/useProfile';
import { useGlobalStore } from '@/zustand/stores/loaderStore';
import { usePageTitle } from '@/hooks/usePageTitle';

const DashboardLayout: React.FC = () => {
    usePageTitle();
    const { token } = useAuth();
    const { setLoader } = useGlobalStore();
    const showMyProfileZ = useShowMyProfile();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setLoader(true, "Loading your dashboard...");
                await showMyProfileZ.refetch();
            } catch (error) {
                setLoader(false);
            } finally {
                setLoader(false);
            }
        };

        fetchProfile();
    }, [setLoader]);

    // Redirect to login if token is not available
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // if (showMyProfileZ.isLoading) {
    //     return <Loader show />;
    // }

    if (showMyProfileZ.data) {
        return (
            <div className="">
                <Outlet />
            </div>
        );
    }
};

export default DashboardLayout;
