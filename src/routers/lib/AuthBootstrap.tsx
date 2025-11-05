
// AuthBootstrap.tsx
import { Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import { showMyProfileService, getMyProfilePermissionsService } from '@/zustand/services/profileService';
import { useProfilePermissionsStore, useProfileStore } from '@/zustand/stores/profileStore';

export default function AuthBootstrap() {
    const { profile } = useProfileStore();
    const { permissions } = useProfilePermissionsStore();
    const setProfile = useProfileStore(s => s.setProfile);
    const setPermissions = useProfilePermissionsStore(s => s.setPermissions);

    useEffect(() => {
        if (!profile) {
            showMyProfileService().then((res) => {
                setProfile(res.result);
            }).catch(() => {
                // optional: forced logout on failure
            });

            getMyProfilePermissionsService().then((res) => {
                setPermissions(res.result.permissions);
            }).catch(() => {
                // optional: handle error
            });
        }
    }, [profile, setProfile, permissions, setPermissions]);

    if (!profile) return <div>Loading Profile</div>;
    return <Outlet />;
}
