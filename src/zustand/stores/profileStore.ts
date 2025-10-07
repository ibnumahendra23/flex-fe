import { create } from "zustand";
import { ProfileRes } from "../types/profileT";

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

