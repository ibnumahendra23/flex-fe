import { create } from "zustand";
import { PermissionTree, ProfileRes } from "../types/profileT";

type ProfileStore = {
  profile: ProfileRes | null;
  setProfile: (profile: ProfileRes) => void;
  updateProfile: (patch: Partial<ProfileRes>) => void;
  clearProfile: () => void;
};

export const useProfileStore = create<ProfileStore>((set, get) => ({
  profile: null,
  setProfile: (profile) => set({ profile }),
  updateProfile: (patch) => {
    const current = get().profile;
    if (!current) return; // nothing to update
    set({ profile: { ...current, ...patch } as ProfileRes });
  },
  clearProfile: () => set({ profile: null }),
}));

type ProfilePermissionsStore = {
  permissions: PermissionTree | null;
  setPermissions: (permissions: PermissionTree) => void;
  clearPermissions: () => void;
}

export const useProfilePermissionsStore = create<ProfilePermissionsStore>((set) => ({
  permissions: null,
  setPermissions: (permissions) => set({ permissions }),
  clearPermissions: () => set({ permissions: null }),
}));
