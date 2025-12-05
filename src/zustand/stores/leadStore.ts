import { create } from "zustand";
import { LeadRes } from "@/zustand/types/leadT";

type LeadStore = {
  lead: LeadRes | null;
  setLead: (lead: LeadRes) => void;
  updateLead: (patch: Partial<LeadRes>) => void;
  clearLead: () => void;
};

export const useLeadStore = create<LeadStore>((set, get) => ({
  lead: null,
  setLead: (lead) => set({ lead }),
  updateLead: (patch) => {
    const current = get().lead;
    if (!current) return;
    set({ lead: { ...current, ...patch } as LeadRes });
  },
  clearLead: () => set({ lead: null }),
}));
