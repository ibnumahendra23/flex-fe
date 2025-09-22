import { create } from "zustand";
import { CompanyRes } from "@/zustand/types/companyT";

type CompanyStore = {
  company: CompanyRes | null;
  setCompany: (company: CompanyRes) => void;
  updateCompany: (patch: Partial<CompanyRes>) => void;
  clearCompany: () => void;
};

export const useCompanyStore = create<CompanyStore>((set, get) => ({
  company: null,
  setCompany: (company) => set({ company }),
  updateCompany: (patch) => {
    const current = get().company;
    if (!current) return; // nothing to update
    set({ company: { ...current, ...patch } as CompanyRes });
  },
  clearCompany: () => set({ company: null }),
}));

