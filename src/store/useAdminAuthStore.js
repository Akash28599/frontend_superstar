import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export const useAdminAuthStore = create(
  persist(
    (set) => ({
      admin: null,
      jwt: null,
      isAuthenticated: false,

      login: (admin, jwt) =>
        set({
          admin,
          jwt,
          isAuthenticated: true,
        }),

      logout: () =>
        set({
          admin: null,
          jwt: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'quiz-admin-auth', // session key
      storage: createJSONStorage(() => sessionStorage), // Use Session Storage instead of Local Storage
    }
  )
);
