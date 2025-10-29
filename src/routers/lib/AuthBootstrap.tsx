
// AuthBootstrap.tsx
import { Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import { showMyProfileService } from '@/zustand/services/profileService';
import { useProfileStore } from '@/zustand/stores/profileStore';

export default function AuthBootstrap() {
    const { profile } = useProfileStore();
    const setProfile = useProfileStore(s => s.setProfile);

    useEffect(() => {
        if (!profile) {
            showMyProfileService().then((res) => {
                setProfile(res.result);
            }).catch(() => {
                // optional: forced logout on failure
            });
        }
    }, [profile, setProfile]);

    if (!profile) return <div>Loading Profile</div>;
    return <Outlet />;
}
