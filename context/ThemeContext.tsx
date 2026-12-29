import React from "react";
import { StatusBar } from "expo-status-bar";
import { useThemeStore, ThemeMode } from "@/store/theme.store";

const ThemedStatusBar: React.FC = () => {
    const colorScheme = useThemeStore((state) => state.colorScheme);
    return <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
        <>
            <ThemedStatusBar />
            {children}
        </>
    );
};

export const useTheme = () => {
    const { colorScheme, isDark, toggleTheme, setTheme } = useThemeStore();
    return { colorScheme, isDark, toggleTheme, setTheme };
};

export { useThemeStore };
export type { ThemeMode };

