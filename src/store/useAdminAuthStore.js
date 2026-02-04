import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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
      name: 'quiz-admin-auth', // localStorage key
    }
  )
);
