
// AuthBootstrap.tsx
import { Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import { showMyProfileService, getMyProfilePermissionsService } from '@/zustand/services/profileService';
import { useProfilePermissionsStore, useProfileStore } from '@/zustand/stores/profileStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import { AccEnum } from '@/zustand/types/authT';
import { PERMISSIONED_ACCOUNTS } from '@/hooks/usePermission';
import RooferStageLoader from '@/components/loading/RooferStageLoader';

export default function AuthBootstrap() {
    const { profile } = useProfileStore();
    const { permissions } = useProfilePermissionsStore();
    const setProfile = useProfileStore(s => s.setProfile);
    const setPermissions = useProfilePermissionsStore(s => s.setPermissions);
    const clearPermissions = useProfilePermissionsStore(s => s.clearPermissions);
    const acc = useAuthStore(s => s.acc);
    const shouldEnforcePermissions = acc ? PERMISSIONED_ACCOUNTS.includes(acc as AccEnum) : false;

    useEffect(() => {
        if (!profile) {
            showMyProfileService().then((res) => {
                setProfile(res.result);
            }).catch(() => {
                // optional: forced logout on failure
            });
        }
    }, [profile, setProfile]);

    useEffect(() => {
        if (!shouldEnforcePermissions) {
            if (permissions) {
                clearPermissions();
            }
            return;
        }

        if (!permissions) {
            getMyProfilePermissionsService().then((res) => {
                setPermissions(res.result.permissions);
            }).catch(() => {
                // optional: handle error
            });
        }
    }, [shouldEnforcePermissions, permissions, setPermissions, clearPermissions]);

    if (!profile) return <RooferStageLoader stage="profile" />;
    if (shouldEnforcePermissions && !permissions) return <RooferStageLoader stage="permission" />;
    return <Outlet />;
}
