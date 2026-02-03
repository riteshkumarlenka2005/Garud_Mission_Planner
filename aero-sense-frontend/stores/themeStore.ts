/**
 * Theme Store using Zustand
 * Manages light/dark theme state with persistence
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ThemeState {
    isDark: boolean;
    toggleTheme: () => void;
    setTheme: (isDark: boolean) => void;
    initializeTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
    persist(
        (set, get) => ({
            isDark: true,

            toggleTheme: () => {
                set((state) => {
                    const newIsDark = !state.isDark;
                    document.documentElement.classList.toggle('dark', newIsDark);
                    return { isDark: newIsDark };
                });
            },

            setTheme: (isDark: boolean) => {
                document.documentElement.classList.toggle('dark', isDark);
                set({ isDark });
            },

            initializeTheme: () => {
                const { isDark } = get();
                document.documentElement.classList.toggle('dark', isDark);
            },
        }),
        {
            name: 'garud-theme-storage',
        }
    )
);

export default useThemeStore;
