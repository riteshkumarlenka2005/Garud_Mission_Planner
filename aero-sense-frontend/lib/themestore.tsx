import { create } from 'zustand';

interface ThemeStore {
    isDark: boolean;
    toggleTheme: () => void;
    initializeTheme: () => void;
}

const getInitialTheme = () => {
    if (typeof window === 'undefined') return true;
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const applyTheme = (isDark: boolean) => {
    if (typeof window === 'undefined') return;

    // Apply to document element
    if (isDark) {
        document.documentElement.classList.add('dark');
        document.documentElement.style.colorScheme = 'dark';
    } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.style.colorScheme = 'light';
    }

    // Apply to body as well for broader coverage
    if (isDark) {
        document.body.classList.add('dark');
    } else {
        document.body.classList.remove('dark');
    }

    // Persist to localStorage
    localStorage.setItem('theme', isDark ? 'dark' : 'light');

    // Dispatch custom event for any listeners
    window.dispatchEvent(new CustomEvent('themechange', { detail: { isDark } }));
};

export const useThemeStore = create<ThemeStore>((set) => ({
    isDark: getInitialTheme(),
    toggleTheme: () => set((state) => {
        const newIsDark = !state.isDark;
        applyTheme(newIsDark);
        return { isDark: newIsDark };
    }),
    initializeTheme: () => {
        const isDark = getInitialTheme();
        applyTheme(isDark);
        set({ isDark });
    },
}));
