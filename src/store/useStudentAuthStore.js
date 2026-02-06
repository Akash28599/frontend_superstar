import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useStudentAuthStore = create(
  persist(
    (set) => ({
      student: null,
      jwt: null,
      isAuthenticated: false,

      login: (student, jwt = null) =>
        set({
          student,
          jwt,
          isAuthenticated: true,
        }),

      logout: () =>
        set({
          student: null,
          jwt: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'quiz-student-auth', // key in localStorage
    }
  )
);
