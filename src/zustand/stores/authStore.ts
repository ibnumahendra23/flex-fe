import { create } from "zustand";
import { ApiSuccess } from "../types/apiT";
import { AccCode, LoginPath, LoginRes } from "../types/authT";
import Cookies from "js-cookie";
import { persist, createJSONStorage } from 'zustand/middleware'

type AuthStore = {
    token: string | null;
    isAuthenticated: boolean;
    acc: AccCode | null;
    setLogin: (res: ApiSuccess<LoginRes>) => string;
    setLogout: () => void;
};

type RegisterStore = {
    email: string | null;
    setEmail: (email: string) => void;
    clearEmail: () => void;
};

type ForgotPasswordStore = {
    email: string | null;
    setEmail: (email: string) => void;
    clearEmail: () => void;
}

type ResetPasswordStore = {
    email: string | null;
    setEmail: (email: string) => void;
    clearEmail: () => void;
}


const tokenName = import.meta.env.VITE_TOKEN_NAME;

// export const useAuthStore = create<AuthStore>((set) => ({
//     token: Cookies.get(tokenName) || null,
//     isAuthenticated: !!Cookies.get(tokenName),
//     acc: null,
//     setLogin: (res: ApiSuccess<LoginRes>) => {
//         const result = res.result;
//         const path = LoginPath[result.acc] ?? '/';
//         Cookies.set(tokenName, result.token, {
//             expires: new Date(result.expires_at),
//             secure: true,
//             sameSite: 'strict',
//         });
//         set({ token: result.token, isAuthenticated: true, acc: result.acc });
//         return path;
//     },
//     setLogout: () => {
//         Cookies.remove(tokenName);
//         set({ token: null, isAuthenticated: false, acc: null });
//         // window.location.href = "/login";
//     },
// }));

export const useAuthStore = create<AuthStore>()(
    persist(
        (set, get) => ({
            token: Cookies.get(tokenName) || null,
            isAuthenticated: !!Cookies.get(tokenName),
            acc: null,
            setLogin: (res) => {
                const r = res.result;
                const path = LoginPath[r.acc] ?? '/';

                Cookies.set(tokenName, r.token, {
                    expires: new Date(r.expires_at),
                    secure: true,
                    sameSite: 'strict',
                });

                set({ token: r.token, isAuthenticated: true, acc: r.acc }); // <- will be persisted by middleware
                return path;
            },
            setLogout: () => {
                Cookies.remove(tokenName);
                set({ token: null, isAuthenticated: false, acc: null });
                // Comment: persisted `acc` will also be updated to null automatically
            },
            setAcc: (acc: AccCode) => set({ acc }),
        }),
        {
            name: 'auth-store', // key in localStorage
            version: 1,
            storage: createJSONStorage(() => localStorage),
            // Comment: Persist only `acc`. `token` stays in Cookie.
            partialize: (state) => ({ acc: state.acc }),
            // Comment: Handle future shape changes safely
            migrate: (persisted, version) => {
                return persisted; // no migration yet
            },
        }
    )
);

export const useRegisterStore = create<RegisterStore>((set) => ({
    email: null,
    setEmail: (email) => set({ email }),
    clearEmail: () => set({ email: null }),
}));

export const useForgotPasswordStore = create<ForgotPasswordStore>((set) => ({
    email: null,
    setEmail: (email) => set({ email }),
    clearEmail: () => set({ email: null }),
}));

export const useResetPasswordStore = create<ResetPasswordStore>((set) => ({
    email: null,
    setEmail: (email) => set({ email }),
    clearEmail: () => set({ email: null }),
}));